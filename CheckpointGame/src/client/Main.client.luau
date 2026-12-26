local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local SoundService = game:GetService("SoundService")
local UserInputService = game:GetService("UserInputService")
local Workspace = game:GetService("Workspace")

local CarMover = require(script.Parent.CarMover)
local FirstPerson = require(script.Parent.FirstPerson)
local Hud = require(script.Parent.Hud)
local Panels = require(script.Parent.Panels)
local Papers = require(script.Parent.Papers)
local Report = require(script.Parent.Report)
local Rulebook = require(script.Parent.Rulebook)
local Shop = require(script.Parent.Shop)
local UI = require(script.Parent.UI)
local Upgrades = require(ReplicatedStorage.Shared.Upgrades)

local Remotes = ReplicatedStorage.Remotes

local state = { phase = "Idle", day = 1, index = 0, total = 0, earnings = 0, mistakes = 0, evidence = false, revving = false }
local profile

local gui = UI.new("ScreenGui", {
	Name = "Checkpoint",
	ResetOnSpawn = false,
	ZIndexBehavior = Enum.ZIndexBehavior.Sibling,
	Parent = Players.LocalPlayer:WaitForChild("PlayerGui"),
})

Hud.create(gui)
Papers.create(gui, function(decision)
	Remotes.Decide:FireServer(decision)
end)
Rulebook.create(gui)
Shop.create(gui, function(id)
	Remotes.Buy:FireServer(id)
end)
Report.create(gui)
FirstPerson.start(gui)

local ping = UI.new("Sound", { Name = "Ping", SoundId = "rbxasset://sounds/electronicpingshort.wav", Volume = 0.5, Parent = SoundService })
local pitches = { good = 1.3, bad = 0.6, alarm = 2, info = 1 }

local function render()
	Hud.render(state, profile)
	Papers.render(state)
	Rulebook.render(state, profile)
	FirstPerson.setReady(state.phase == "Inspecting" and state.docs ~= nil)
end

-- Better tools work faster, so each player's own prompts use their own upgrades.
local function tunePrompt(prompt)
	if not profile or not prompt:IsA("ProximityPrompt") then
		return
	end
	if prompt.Name == "Scan" then
		prompt.HoldDuration = Upgrades.ScanSeconds[profile.upgrades.uv + 1]
	elseif prompt.Name == "Pry" then
		prompt.HoldDuration = Upgrades.PrySeconds[profile.upgrades.crowbar + 1]
	end
end

Remotes.State.OnClientEvent:Connect(function(newState)
	state = newState
	render()
end)

local vehicles = Workspace:WaitForChild("Vehicles")
Remotes.Profile.OnClientEvent:Connect(function(newProfile)
	profile = newProfile
	Shop.render(profile)
	render()
	for _, descendant in vehicles:GetDescendants() do
		tunePrompt(descendant)
	end
end)
vehicles.DescendantAdded:Connect(tunePrompt)
CarMover.start(vehicles)

Remotes.Toast.OnClientEvent:Connect(function(text, kind, title)
	Hud.toast(text, kind, title)
	ping.PlaybackSpeed = pitches[kind] or 1
	ping:Play()
end)
Remotes.OpenPanel.OnClientEvent:Connect(Panels.open)
Remotes.Report.OnClientEvent:Connect(Report.show)

UserInputService.InputBegan:Connect(function(input, handled)
	if handled then
		return
	end
	if input.KeyCode == Enum.KeyCode.Q and state.docs and state.phase == "Inspecting" then
		Panels.toggle("Papers")
	elseif input.KeyCode == Enum.KeyCode.R then
		Panels.toggle("Rulebook")
	end
end)

render()
Remotes.Ready:FireServer()
