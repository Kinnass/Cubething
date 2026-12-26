-- Runs a shift from the first car to the final report.
-- Phases: Idle -> Arriving -> Inspecting -> (Fleeing) -> Leaving -> next car or Idle
local Lighting = game:GetService("Lighting")
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")

local PlayerData = require(script.Parent.PlayerData)
local VehicleBuilder = require(script.Parent.VehicleBuilder)

local Shared = ReplicatedStorage.Shared
local Config = require(Shared.Config)
local Motion = require(Shared.Motion)
local Rules = require(Shared.Rules)
local Scoring = require(Shared.Scoring)
local Travelers = require(Shared.Travelers)

local Remotes = ReplicatedStorage.Remotes
local Road = Config.Road
local Timing = Config.Timing

local Shift = {}

local rng = Random.new()
local world
local state = { phase = "Idle", day = 1, index = 0, total = 0, earnings = 0, mistakes = 0, correct = 0, carId = 0 }

local nextCar

local function roadAt(x)
	return CFrame.new(x, 0.2, 0)
end

-- Only what players are allowed to know. Hidden contraband and faults never leave the server.
local function snapshot()
	return {
		phase = state.phase,
		day = state.day,
		index = state.index,
		total = state.total,
		earnings = state.earnings,
		mistakes = state.mistakes,
		docs = if state.papersTaken then state.traveler.docs else nil,
		evidence = state.found ~= nil and next(state.found) ~= nil,
		revving = state.revving == true,
		rules = if state.rules
			then { date = state.rules.date, active = state.rules.active, banned = state.rules.banned }
			else nil,
	}
end

local function broadcast()
	Remotes.State:FireAllClients(snapshot())
end

local function toast(text, kind, title)
	Remotes.Toast:FireAllClients(text, kind, title)
end

local function level(player, upgrade)
	local data = PlayerData.get(player)
	return if data then data.upgrades[upgrade] else 0
end

local function drive(car, from, to, seconds, style)
	VehicleBuilder.setSolid(car, false)
	Motion.start(car.model, from, to, seconds, style)
end

local function endShift()
	local passed = state.mistakes < Config.MaxMistakes
	local total = math.max(0, state.earnings)
	if not passed then
		total //= 2
	end

	for _, player in Players:GetPlayers() do
		local data = PlayerData.get(player)
		if data then
			-- Late joiners are paid for the cars they were here for.
			local joinedAt = state.joined[player] or state.index
			local share = math.clamp((state.index - joinedAt + 1) / state.index, 0, 1)
			local pay = math.floor(total * share)
			data.money += pay
			if passed and data.day <= state.day then
				data.day += 1
			end
			PlayerData.changed(player)
			Remotes.Report:FireClient(player, {
				day = state.day,
				passed = passed,
				cars = state.index,
				correct = state.correct,
				mistakes = state.mistakes,
				earnings = state.earnings,
				pay = pay,
				nextDay = data.day,
			})
			task.spawn(PlayerData.save, player)
		end
	end

	state.phase = "Idle"
	state.rules = nil
	world.startPrompt.Enabled = true
	broadcast()
end

local farewells = {
	Approve = "Thank you, officer!",
	Deny = "Oh, come ON!",
	Arrest = "Fine. You got me.",
	Caught = "My tires!",
	Escaped = "See ya, slowpoke!",
}

local kinds = { Correct = "good", Mistake = "bad", Neutral = "info" }

local function money(amount)
	return (if amount < 0 then "-$" else "+$") .. math.abs(amount)
end

-- Settles the current car, sends it on its way and moves on.
local function finish(decision)
	local car = state.car
	state.phase = "Leaving"
	state.revving = false
	VehicleBuilder.setPrompts(car, false, false)
	world.spikes.prompt.Enabled = false

	local result = Scoring.resolve(decision, state.traveler, state.found, os.clock() - state.startedAt)
	state.earnings += result.pay
	if result.verdict == "Correct" then
		state.correct += 1
	elseif result.verdict == "Mistake" then
		state.mistakes += 1
	end
	toast(result.detail .. "  " .. money(result.pay), kinds[result.verdict], result.title)
	VehicleBuilder.say(car, farewells[decision])
	broadcast()

	if decision == "Approve" then
		world.gate.open()
		task.wait(0.4)
		drive(car, roadAt(Road.BayX), roadAt(Road.ExitX), Timing.Leave, "Depart")
		task.wait(Timing.Leave)
	elseif decision == "Deny" then
		drive(car, roadAt(Road.BayX), roadAt(Road.SpawnX), Timing.Leave, "Depart")
		task.wait(Timing.Leave)
	elseif decision == "Escaped" then
		task.wait(1.5) -- already speeding away
	else
		task.wait(1)
		VehicleBuilder.fadeOut(car, 1)
	end

	if decision == "Arrest" or decision == "Caught" then
		world.cell.add(state.traveler.look)
		for _, item in state.found do
			world.evidence.add(item)
		end
	end
	VehicleBuilder.destroy(car)
	world.gate.close()
	world.spikes.raise(false)
	world.setScale(nil)
	task.wait(Timing.BetweenCars)

	if state.index >= state.total or state.mistakes >= Config.MaxMistakes then
		endShift()
	else
		nextCar()
	end
end

local function flee()
	local car = state.car
	state.phase = "Fleeing"
	VehicleBuilder.setPrompts(car, false, false)
	broadcast()
	world.gate.smash()
	drive(car, roadAt(Road.BayX), roadAt(Road.ExitX), Timing.Flee, "Depart")

	-- Stop with the front wheels on the strip, not the middle of the car.
	local stopX = Road.SpikesX - 7
	task.wait(Motion.departSecondsTo((stopX - Road.BayX) / (Road.ExitX - Road.BayX), Timing.Flee))

	if state.spiked then
		car.model:PivotTo(roadAt(stopX))
		Motion.start(car.model, roadAt(stopX), roadAt(stopX), 0.1, "Arrive")
		finish("Caught")
	else
		finish("Escaped")
	end
end

local function startRevving()
	state.revving = true
	world.spikes.prompt.Enabled = true
	VehicleBuilder.say(state.car, "You'll never catch me!")
	toast("ARREST them now, or run to the yellow SPIKES lever!", "alarm", "THEY'RE MAKING A RUN FOR IT")
	broadcast()

	local id = state.carId
	task.delay(Timing.RevWarning, function()
		if state.carId == id and state.phase == "Inspecting" then
			flee()
		end
	end)
end

local function onPapers()
	if state.phase ~= "Inspecting" or state.papersTaken then
		return false
	end
	state.papersTaken = true
	VehicleBuilder.setPrompts(state.car, false, true)
	VehicleBuilder.takePassport(state.car)
	VehicleBuilder.say(state.car, state.traveler.line)
	broadcast()
	return true
end

local function onScan(player, id)
	local slot = state.car.spots[id]
	if state.phase ~= "Inspecting" or slot.opened then
		return
	end
	local traveler = state.traveler
	local grease = traveler.dirty[id] and level(player, "uv") < 2
	VehicleBuilder.showScan(slot, traveler.contraband[id] ~= nil or grease == true)
end

local function onPry(player, id)
	local slot = state.car.spots[id]
	if state.phase ~= "Inspecting" or slot.opened then
		return
	end
	local item = state.traveler.contraband[id]
	VehicleBuilder.openSpot(state.car, slot, item)

	if item then
		state.found[id] = item
		toast("Open PAPERS and arrest the driver.", "good", "FOUND: " .. string.upper(item.name))
		if state.traveler.flees and not state.revving then
			startRevving()
		end
	elseif level(player, "crowbar") < 2 then
		state.earnings += Config.Pay.CleanPanelDamage
		toast("Nothing in there. Repairs cost $" .. -Config.Pay.CleanPanelDamage .. ".", "info")
	end
	broadcast()
end

function nextCar()
	state.index += 1
	state.carId += 1
	state.traveler = Travelers.generate(rng, state.rules, state.index)
	state.found = {}
	state.papersTaken = false
	state.revving = false
	state.spiked = false
	state.phase = "Arriving"

	local start, bay = roadAt(Road.SpawnX), roadAt(Road.BayX)
	local car = VehicleBuilder.build(state.traveler, start, world.vehicles)
	state.car = car
	car.papers.Triggered:Connect(function(player)
		if onPapers() then
			Remotes.OpenPanel:FireClient(player, "Papers")
		end
	end)
	for id, slot in car.spots do
		slot.scan.Triggered:Connect(function(player)
			onScan(player, id)
		end)
		slot.pry.Triggered:Connect(function(player)
			onPry(player, id)
		end)
	end
	broadcast()

	-- The sun moves as the shift goes on.
	TweenService:Create(Lighting, TweenInfo.new(4), { ClockTime = 8.4 + 8.4 * (state.index - 1) / state.total }):Play()

	drive(car, start, bay, Timing.Arrive, "Arrive")
	task.wait(Timing.Arrive)
	car.model:PivotTo(bay)
	VehicleBuilder.setSolid(car, true)
	world.setScale(state.traveler.vehicle.weight)

	state.phase = "Inspecting"
	state.startedAt = os.clock()
	VehicleBuilder.setPrompts(car, true, false)
	broadcast()
end

local function startShift(player)
	local data = PlayerData.get(player)
	if state.phase ~= "Idle" or not data then
		return
	end
	world.startPrompt.Enabled = false
	world.cell.clear()
	world.evidence.clear()
	state.day = data.day
	state.rules = Rules.forDay(data.day)
	state.total = state.rules.cars
	state.index = 0
	state.earnings = 0
	state.mistakes = 0
	state.correct = 0
	state.joined = {}
	for _, other in Players:GetPlayers() do
		state.joined[other] = 1
	end

	local fresh = {}
	for _, kind in Rules.Kinds do
		if kind.day == data.day and data.day > 1 then
			table.insert(fresh, kind.text)
		end
	end
	toast(
		if #fresh > 0 then "New rule: " .. table.concat(fresh, " ") else "Check the papers. Search the car. Decide.",
		"info",
		"DAY " .. data.day .. " BEGINS"
	)
	nextCar()
end

local allowed = { Approve = true, Deny = true, Arrest = true }

local function nearBay(player)
	local root = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
	return root ~= nil and (root.CFrame.Position - roadAt(Road.BayX).Position).Magnitude <= Config.DecideDistance
end

local function decide(player, decision)
	if type(decision) ~= "string" or not allowed[decision] then
		return
	end
	if state.phase ~= "Inspecting" or not state.papersTaken then
		return
	end
	if not nearBay(player) then
		Remotes.Toast:FireClient(player, "Get back to the checkpoint first.", "bad")
		return
	end
	if decision == "Arrest" and next(state.found) == nil then
		Remotes.Toast:FireClient(player, "You need to find contraband before you can arrest anyone.", "bad")
		return
	end
	finish(decision)
end

function Shift.start(builtWorld)
	world = builtWorld

	world.startPrompt.Triggered:Connect(startShift)
	world.shopPrompt.Triggered:Connect(function(player)
		Remotes.OpenPanel:FireClient(player, "Shop")
	end)
	world.spikes.prompt.Triggered:Connect(function()
		if state.spiked or not (state.revving or state.phase == "Fleeing") then
			return
		end
		state.spiked = true
		world.spikes.prompt.Enabled = false
		world.spikes.raise(true)
		toast("Spike strip deployed!", "good")
	end)

	Remotes.Decide.OnServerEvent:Connect(decide)
	Remotes.Buy.OnServerEvent:Connect(PlayerData.buy)
	Remotes.Ready.OnServerEvent:Connect(function(player)
		Remotes.State:FireClient(player, snapshot())
		local data = PlayerData.get(player)
		if data then
			Remotes.Profile:FireClient(player, data)
		end
	end)

	Players.PlayerAdded:Connect(function(player)
		if state.phase ~= "Idle" then
			state.joined[player] = state.index
		end
	end)
	Players.PlayerRemoving:Connect(function(player)
		if state.joined then
			state.joined[player] = nil
		end
	end)
end

return Shift
