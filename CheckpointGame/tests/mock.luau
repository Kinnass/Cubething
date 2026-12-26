-- A small stand-in for the Roblox engine, so the real scripts from the built place
-- file can run outside Studio. Properties and enums are checked against Roblox's own
-- class list by Lune; timing, events and services are simulated here.
local fs = require("@lune/fs")
local luau = require("@lune/luau")
local roblox = require("@lune/roblox")

local Mock = {}
Mock.errors = {}
Mock.warnings = {}

---------------------------------------------------------------- virtual time
local now = 0
local queue = {}

local function run(thread, ...)
	local ok, err = coroutine.resume(thread, ...)
	if not ok then
		table.insert(Mock.errors, tostring(err) .. "\n" .. debug.traceback(thread))
	end
end

local function schedule(at, thread, ...)
	table.insert(queue, { at = at, thread = thread, args = table.pack(...) })
end

local task = {}
function task.spawn(f, ...)
	local thread = if type(f) == "thread" then f else coroutine.create(f)
	run(thread, ...)
	return thread
end
function task.delay(seconds, f, ...)
	schedule(now + seconds, coroutine.create(f), ...)
end
function task.defer(f, ...)
	schedule(now, coroutine.create(f), ...)
end
function task.wait(seconds)
	schedule(now + math.max(seconds or 0, 1 / 60), coroutine.running())
	return coroutine.yield()
end

---------------------------------------------------------------- signals
local function newSignal()
	local signal = { handlers = {} }
	function signal:Connect(f)
		table.insert(self.handlers, f)
		return { Disconnect = function() end }
	end
	function signal:Fire(...)
		for _, f in table.clone(self.handlers) do
			task.spawn(f, ...)
		end
	end
	return signal
end

local signals = {}
function Mock.signal(instance, name)
	signals[instance] = signals[instance] or {}
	signals[instance][name] = signals[instance][name] or newSignal()
	return signals[instance][name]
end

local renderStepped = newSignal()

function Mock.advance(seconds)
	local stop = now + seconds
	while now < stop do
		now += 1 / 30
		local due = {}
		for i = #queue, 1, -1 do
			if queue[i].at <= now then
				table.insert(due, table.remove(queue, i))
			end
		end
		table.sort(due, function(a, b)
			return a.at < b.at
		end)
		for _, item in due do
			run(item.thread, table.unpack(item.args, 1, item.args.n))
		end
		renderStepped:Fire(1 / 30)
	end
end

function Mock.now()
	return now
end

---------------------------------------------------------------- engine methods
for class, events in {
	ProximityPrompt = { "Triggered" },
	TextButton = { "Activated" },
	NumberValue = { "Changed" },
	Folder = { "ChildAdded", "ChildRemoved", "DescendantAdded" },
	Player = { "CharacterAdded" },
	RemoteEvent = { "OnServerEvent", "OnClientEvent" },
} do
	for _, event in events do
		roblox.implementProperty(class, event, function(instance)
			return Mock.signal(instance, event)
		end)
	end
end

Mock.voxels = {} -- the highest solid cell of every terrain column
roblox.implementMethod("Terrain", "SetMaterialColor", function() end)
roblox.implementMethod("Terrain", "WriteVoxels", function(_, region, cell, materials, occupancy)
	local size, corner = region.size, region.corner
	assert(#materials * cell == size.X and #materials[1] * cell == size.Y and #materials[1][1] * cell == size.Z, "voxel lists don't fit the region")
	for i, layers in occupancy do
		for k = 1, #layers[1] do
			for j = #layers, 1, -1 do
				if layers[j][k] > 0 then
					table.insert(Mock.voxels, { corner.X + (i - 0.5) * cell, corner.Y + (j - 1 + layers[j][k]) * cell, corner.Z + (k - 0.5) * cell, materials[i][j][k].Name })
					break
				end
			end
		end
	end
end)
roblox.implementMethod("Instance", "GetPropertyChangedSignal", function(instance, name)
	return Mock.signal(instance, "changed_" .. name)
end)
roblox.implementMethod("Workspace", "GetServerTimeNow", function()
	return now
end)
roblox.implementMethod("Workspace", "BulkMoveTo", function(_, parts, cframes)
	assert(#parts == #cframes, "BulkMoveTo needs lists of the same length")
	for i, part in parts do
		part.CFrame = cframes[i]
	end
end)
roblox.implementMethod("Instance", "WaitForChild", function(parent, name)
	return assert(parent:FindFirstChild(name), "WaitForChild would hang on " .. name)
end)
roblox.implementMethod("Model", "PivotTo", function(model, target)
	local pivot = model.PrimaryPart.CFrame
	for _, child in model:GetDescendants() do
		if child:IsA("BasePart") then
			child.CFrame = target * pivot:ToObjectSpace(child.CFrame)
		end
	end
end)
roblox.implementMethod("Sound", "Play", function() end)

-- Values crossing a RemoteEvent are copied, exactly like the real thing.
local function copy(value, path)
	if type(value) == "table" then
		local out = {}
		for key, inner in value do
			assert(type(key) == "string" or type(key) == "number", "bad remote key at " .. path)
			out[key] = copy(inner, path .. "." .. tostring(key))
		end
		return out
	end
	assert(type(value) ~= "function", "function sent through a remote at " .. path)
	return value
end

Mock.sent = {} -- everything the server sent to clients
Mock.clients = {} -- player -> true once their client script runs

local function toClient(remote, player, ...)
	local args = copy({ ... }, remote.Name)
	table.insert(Mock.sent, { remote = remote.Name, player = player, args = args })
	if Mock.clients[player] then
		Mock.signal(remote, "OnClientEvent"):Fire(table.unpack(args, 1, select("#", ...)))
	end
end
roblox.implementMethod("RemoteEvent", "FireClient", function(remote, player, ...)
	assert(player.ClassName == "Player", "FireClient needs a player first")
	toClient(remote, player, ...)
end)
roblox.implementMethod("RemoteEvent", "FireAllClients", function(remote, ...)
	for _, player in Mock.players do
		toClient(remote, player, ...)
	end
end)
roblox.implementMethod("RemoteEvent", "FireServer", function(remote, ...)
	Mock.signal(remote, "OnServerEvent"):Fire(Mock.localPlayer, ...)
end)

---------------------------------------------------------------- services
Mock.players = {}
Mock.saved = {}
Mock.storeDown = false

local playerAdded, playerRemoving = newSignal(), newSignal()

function Mock.build(placePath)
	local place = roblox.deserializePlace(fs.readFile(placePath))
	local services = {
		Players = place:GetService("Players"),
		RunService = {
			RenderStepped = renderStepped,
			IsStudio = function() return true end,
			BindToRenderStep = function(_, _, priority, f)
				assert(type(priority) == "number", "render priority must be a number")
				renderStepped:Connect(f)
			end,
		},
		ProximityPromptService = { PromptButtonHoldBegan = newSignal(), PromptButtonHoldEnded = newSignal() },
		UserInputService = { InputBegan = newSignal() },
		SoundService = place:GetService("SoundService"),
		TweenService = {
			Create = function(_, instance, info, goals)
				assert(info.isTweenInfo, "TweenService needs a TweenInfo")
				return {
					Play = function()
						for key, value in goals do
							instance[key] = value
							if instance.ClassName == "NumberValue" then
								Mock.signal(instance, "Changed"):Fire(value)
							end
						end
					end,
				}
			end,
		},
		DataStoreService = {
			GetDataStore = function()
				return {
					GetAsync = function(_, key)
						assert(not Mock.storeDown, "DataStore is down")
						return copy(Mock.saved[key], key)
					end,
					UpdateAsync = function(_, key, f)
						assert(not Mock.storeDown, "DataStore is down")
						Mock.saved[key] = copy(f(Mock.saved[key]), key)
					end,
				}
			end,
		},
	}
	Mock.place = place
	Mock.services = services

	roblox.implementProperty("Players", "PlayerAdded", function() return playerAdded end)
	roblox.implementProperty("Players", "PlayerRemoving", function() return playerRemoving end)
	local camera = roblox.Instance.new("Camera")
	camera.CFrame = roblox.CFrame.new()
	camera.ViewportSize = roblox.Vector2.new(1280, 720)
	camera.Parent = place:GetService("Workspace")
	place:GetService("Workspace").CurrentCamera = camera
	roblox.implementMethod("Players", "GetPlayers", function() return table.clone(Mock.players) end)

	local gameProxy = {
		GetService = function(_, name)
			return services[name] or place:GetService(name)
		end,
		BindToClose = function() end,
	}

	-- The server and each client get their own copy of every module, as on Roblox.
	function Mock.newRealm()
		local cache = {}
		local realm = {}
		local function environment(script)
			local env = {
				script = script,
				game = gameProxy,
				task = task,
				warn = function(...)
					table.insert(Mock.warnings, table.concat({ ... }, " "))
				end,
				require = function(module)
					return realm.require(module)
				end,
				os = { clock = function() return now end, time = os.time },
				Region3 = {
					new = function(low, high)
						for _, axis in { "X", "Y", "Z" } do
							assert(low[axis] % 4 == 0 and high[axis] % 4 == 0, "terrain regions must sit on the 4-stud grid")
						end
						return { corner = low, size = high - low }
					end,
				},
				TweenInfo = { new = function(...) return { isTweenInfo = true, ... } end },
				Random = {
					new = function(seed)
						local state = seed or math.random(1, 2 ^ 30)
						local function roll()
							state = (state * 1103515245 + 12345) % 2147483648
							return state / 2147483648
						end
						return {
							NextNumber = function(_, low, high)
								return if low then low + (high - low) * roll() else roll()
							end,
							NextInteger = function(_, low, high)
								assert(low <= high, "NextInteger range is empty")
								return low + math.floor(roll() * (high - low + 1))
							end,
						}
					end,
				},
			}
			for _, name in { "Instance", "Enum", "CFrame", "Vector3", "Vector2", "UDim", "UDim2", "Color3", "ColorSequence" } do
				env[name] = roblox[name]
			end
			return env
		end
		function realm.run(script)
			local chunk = luau.load(script.Source, {
				debugName = script:GetFullName(),
				environment = environment(script),
				injectGlobals = true,
			})
			return chunk()
		end
		function realm.require(module)
			assert(module.ClassName == "ModuleScript", "require needs a ModuleScript")
			if cache[module] == nil then
				cache[module] = realm.run(module)
			end
			return cache[module]
		end
		return realm
	end
	return place
end

local nextId = 100
function Mock.join(name, userId)
	local player = roblox.Instance.new("Player")
	player.Name = name
	nextId += 1
	player.UserId = userId or nextId
	local gui = roblox.Instance.new("Folder")
	gui.Name = "PlayerGui"
	gui.Parent = player

	local character = roblox.Instance.new("Model")
	local root = roblox.Instance.new("Part")
	root.Name = "HumanoidRootPart"
	root.CFrame = roblox.CFrame.new(0, 3, 8)
	root.Parent = character
	local humanoid = roblox.Instance.new("Humanoid")
	humanoid.MoveDirection = roblox.Vector3.new(0, 0, 0)
	humanoid.Parent = character
	-- References only hold between instances that are already in the place.
	character.Name = name
	character.Parent = Mock.place:GetService("Workspace")
	player.Parent = Mock.services.Players
	player.Character = character
	table.insert(Mock.players, player)
	if not Mock.localPlayer then
		Mock.localPlayer = player
		Mock.services.Players.LocalPlayer = player
	end
	playerAdded:Fire(player)
	Mock.signal(player, "CharacterAdded"):Fire(character)
	return player
end

function Mock.leave(player)
	playerRemoving:Fire(player)
	table.remove(Mock.players, table.find(Mock.players, player))
	player.Character:Destroy()
	player.Parent = nil
end

function Mock.trigger(prompt, player)
	assert(prompt and prompt.Enabled, "prompt is not usable: " .. (prompt and prompt.Name or "missing"))
	Mock.signal(prompt, "Triggered"):Fire(player)
end

return Mock
