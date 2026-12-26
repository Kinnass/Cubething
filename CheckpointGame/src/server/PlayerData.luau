-- Loads, holds and saves each player's money, day and upgrades.
local DataStoreService = game:GetService("DataStoreService")
local Players = game:GetService("Players")
local RunService = game:GetService("RunService")

local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage.Shared.Config)
local Upgrades = require(ReplicatedStorage.Shared.Upgrades)

local PlayerData = {}

local profiles = {} -- player -> { data, canSave }
local store

local function blank()
	return { money = 0, day = 1, upgrades = { uv = 0, crowbar = 0, boots = 0 } }
end

local function whole(value, low, high, fallback)
	if type(value) ~= "number" or value ~= value then
		return fallback
	end
	return math.clamp(math.floor(value), low, high)
end

-- Never trust the shape of saved data: old versions and bad writes happen.
local function sanitize(raw)
	local data = blank()
	if type(raw) ~= "table" then
		return data
	end
	data.money = whole(raw.money, 0, 1e9, 0)
	data.day = whole(raw.day, 1, 1e6, 1)
	for id in data.upgrades do
		local level = if type(raw.upgrades) == "table" then raw.upgrades[id] else nil
		data.upgrades[id] = whole(level, 0, Upgrades.MaxLevel, 0)
	end
	return data
end

local function applySpeed(player)
	local profile = profiles[player]
	local humanoid = player.Character and player.Character:FindFirstChildOfClass("Humanoid")
	if profile and humanoid then
		humanoid.WalkSpeed = Config.BaseWalkSpeed * Upgrades.SpeedMultiplier[profile.data.upgrades.boots + 1]
	end
end

local function updateLeaderstats(player)
	local stats = player:FindFirstChild("leaderstats")
	local profile = profiles[player]
	if stats and profile then
		stats.Money.Value = profile.data.money
		stats.Day.Value = profile.data.day
	end
end

function PlayerData.changed(player)
	updateLeaderstats(player)
	applySpeed(player)
	local profile = profiles[player]
	if profile then
		ReplicatedStorage.Remotes.Profile:FireClient(player, profile.data)
	end
end

function PlayerData.get(player)
	local profile = profiles[player]
	return if profile then profile.data else nil
end

function PlayerData.save(player)
	local profile = profiles[player]
	if not profile or not profile.canSave then
		return
	end
	local data = profile.data
	local ok, err = pcall(function()
		store:UpdateAsync("player_" .. player.UserId, function()
			return data
		end)
	end)
	if not ok then
		warn("[PlayerData] Could not save " .. player.Name .. ": " .. tostring(err))
	end
end

local function load(player)
	local raw
	local ok, err = pcall(function()
		raw = store:GetAsync("player_" .. player.UserId)
	end)
	if not ok then
		warn("[PlayerData] Could not load " .. player.Name .. ": " .. tostring(err))
	end
	-- If loading failed, never save, or we would wipe their real progress.
	return { data = sanitize(raw), canSave = ok }
end

local function onJoin(player)
	if profiles[player] then
		return
	end
	local stats = Instance.new("Folder")
	stats.Name = "leaderstats"
	for _, name in { "Day", "Money" } do
		local value = Instance.new("IntValue")
		value.Name = name
		value.Parent = stats
	end
	stats.Parent = player

	player.CharacterAdded:Connect(function(character)
		character:WaitForChild("Humanoid")
		applySpeed(player)
	end)

	local profile = load(player)
	if player.Parent ~= Players then
		return -- left while loading
	end
	profiles[player] = profile
	PlayerData.changed(player)
	if not profile.canSave then
		ReplicatedStorage.Remotes.Toast:FireClient(player, "Progress won't be saved this session.", "bad")
	end
end

function PlayerData.start()
	local ok, result = pcall(function()
		return DataStoreService:GetDataStore("Checkpoint_v1")
	end)
	if ok then
		store = result
	else
		warn("[PlayerData] Saving is off: " .. tostring(result))
	end

	Players.PlayerAdded:Connect(onJoin)
	for _, player in Players:GetPlayers() do
		task.spawn(onJoin, player)
	end
	Players.PlayerRemoving:Connect(function(player)
		PlayerData.save(player)
		profiles[player] = nil
	end)
	game:BindToClose(function()
		if RunService:IsStudio() then
			return
		end
		local waiting = 0
		for player in profiles do
			waiting += 1
			task.spawn(function()
				PlayerData.save(player)
				waiting -= 1
			end)
		end
		while waiting > 0 do
			task.wait()
		end
	end)
end

function PlayerData.buy(player, id)
	local data = PlayerData.get(player)
	local upgrade = if type(id) == "string" then Upgrades.get(id) else nil
	if not data or not upgrade then
		return
	end
	local price = upgrade.prices[data.upgrades[id] + 1]
	if not price then
		return -- already maxed
	end
	if data.money < price then
		ReplicatedStorage.Remotes.Toast:FireClient(player, "You need $" .. (price - data.money) .. " more.", "bad")
		return
	end
	data.money -= price
	data.upgrades[id] += 1
	PlayerData.changed(player)
	ReplicatedStorage.Remotes.Toast:FireClient(player, upgrade.name .. " upgraded!", "good")
end

return PlayerData
