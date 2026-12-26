-- Usage: rojo build -o build/AnythingToDeclare.rbxl && lune run tests/run.luau
-- Plays the real scripts from the built place, using only what a player can see.
local fs = require("@lune/fs")
local process = require("@lune/process")
local roblox = require("@lune/roblox")
local serde = require("@lune/serde")
local Mock = require("./mock")

local CFrame, Vector3 = roblox.CFrame, roblox.Vector3

local PLACE = process.args[1] or "build/AnythingToDeclare.rbxl"
local DUMP = process.args[2] -- optional folder for layout snapshots

local passed, failed = 0, 0
local function check(name, ok, detail)
	if ok then
		passed += 1
	else
		failed += 1
		print("FAIL  " .. name .. (if detail then "  (" .. tostring(detail) .. ")" else ""))
	end
end
local function flushErrors(where)
	check(where .. ": no script errors", #Mock.errors == 0, Mock.errors[1])
	table.clear(Mock.errors)
end

local place = Mock.build(PLACE)
local Shared = place:GetService("ReplicatedStorage").Shared
local Remotes = place:GetService("ReplicatedStorage").Remotes
local Workspace = place:GetService("Workspace")
local server = Mock.newRealm()
local Rules = server.require(Shared.Rules)
local Travelers = server.require(Shared.Travelers)
local Scoring = server.require(Shared.Scoring)
local Catalog = server.require(Shared.Catalog)
local Config = server.require(Shared.Config)

---------------------------------------------------------------- layout dumps
local function dump3d(name)
	if not DUMP then
		return
	end
	local parts = {}
	for _, item in Workspace:GetDescendants() do
		if item:IsA("BasePart") and item.Transparency < 1 and item.Name ~= "HumanoidRootPart" then
			local text, back, face
			local sign = item:FindFirstChild("Sign")
			if sign then
				text = sign.Label.Text
				face = sign.Face.Name
				if sign.Label.BackgroundTransparency < 1 then
					local b = sign.Label.BackgroundColor3
					back = { b.R, b.G, b.B }
				end
			end
			local c, ink = item.Color, sign and sign.Label.TextColor3
			table.insert(parts, {
				name = item.Name,
				size = { item.Size.X, item.Size.Y, item.Size.Z },
				cf = { item.CFrame:GetComponents() },
				color = { c.R, c.G, c.B },
				alpha = 1 - item.Transparency,
				neon = item.Material.Name == "Neon",
				shape = if item.ClassName == "Part" then item.Shape.Name else item.ClassName,
				material = item.Material.Name,
				hand = item:FindFirstAncestor("ViewModel") ~= nil,
				text = text,
				face = face,
				back = back,
				ink = ink and { ink.R, ink.G, ink.B },
			})
		end
	end
	fs.writeFile(DUMP .. "/" .. name .. ".world.json", serde.encode("json", parts))
	if name == "start" then
		fs.writeFile(DUMP .. "/terrain.json", serde.encode("json", Mock.voxels))
		print(#parts .. " visible parts")
	end
end

local function dumpUi(name, player)
	if not DUMP then
		return
	end
	local function rgb(c)
		return string.format("rgb(%d,%d,%d)", c.R * 255, c.G * 255, c.B * 255)
	end
	local function dim(d)
		return { d.X.Scale, d.X.Offset, d.Y.Scale, d.Y.Offset }
	end
	local function walk(item)
		local node = { class = item.ClassName, name = item.Name, children = {} }
		if item:IsA("GuiObject") then
			node.pos, node.size = dim(item.Position), dim(item.Size)
			node.anchor = { item.AnchorPoint.X, item.AnchorPoint.Y }
			node.visible, node.rotation = item.Visible, item.Rotation
			node.bg, node.bgAlpha = rgb(item.BackgroundColor3), 1 - item.BackgroundTransparency
			node.order, node.z, node.clip = item.LayoutOrder, item.ZIndex, item.ClipsDescendants
		end
		if item.ClassName == "TextLabel" or item.ClassName == "TextButton" then
			node.text, node.textSize, node.ink = item.Text, item.TextSize, rgb(item.TextColor3)
			node.align, node.font = item.TextXAlignment.Name, item.Font.Name
			node.wrap, node.textAlpha = item.TextWrapped, 1 - item.TextTransparency
		elseif item.ClassName == "UICorner" then
			node.radius = item.CornerRadius.Offset
		elseif item.ClassName == "UIStroke" then
			node.color, node.thickness = rgb(item.Color), item.Thickness
		elseif item.ClassName == "UIPadding" then
			node.pad = { item.PaddingTop.Offset, item.PaddingRight.Offset, item.PaddingBottom.Offset, item.PaddingLeft.Offset }
		elseif item.ClassName == "UIListLayout" then
			node.gap, node.dir, node.halign = item.Padding.Offset, item.FillDirection.Name, item.HorizontalAlignment.Name
		end
		for _, child in item:GetChildren() do
			table.insert(node.children, walk(child))
		end
		return node
	end
	fs.writeFile(DUMP .. "/" .. name .. ".ui.json", serde.encode("json", walk(player.PlayerGui.Checkpoint)))
end

---------------------------------------------------------------- 1. generated cars
do
	local rng = { NextInteger = function(_, a, b) return math.random(a, b) end, NextNumber = function() return math.random() end }
	local roles, seen = { Clean = 0, Paperwork = 0, Smuggler = 0 }, {}
	local bad
	for day = 1, 30 do
		local rules = Rules.forDay(day)
		for index = 1, 400 do
			local t = Travelers.generate(rng, rules, index)
			roles[t.role] += 1
			local hidden = next(t.contraband) ~= nil
			for _, fault in t.faults do
				seen[fault] = true
			end
			if t.role == "Clean" and (hidden or #t.faults > 0) then
				bad = "clean car with a problem on day " .. day .. ": " .. tostring(t.faults[1])
			elseif t.role == "Paperwork" and (hidden or #t.faults == 0) then
				bad = "paperwork car with nothing wrong on day " .. day
			elseif t.role == "Smuggler" and not hidden then
				bad = "smuggler with nothing hidden"
			end
			for id in t.contraband do
				if t.dirty[id] then
					bad = "spot is both dirty and loaded"
				end
			end
			-- The right call must always count as right, and the wrong one as wrong.
			local best = if hidden then "Arrest" elseif #t.faults > 0 then "Deny" else "Approve"
			if Scoring.resolve(best, t, t.contraband, 10).verdict ~= "Correct" then
				bad = best .. " was not accepted for " .. t.role
			end
			if best ~= "Approve" and Scoring.resolve("Approve", t, {}, 10).verdict ~= "Mistake" then
				bad = "approving a bad car was accepted"
			end
			if best == "Approve" and Scoring.resolve("Deny", t, {}, 10).verdict ~= "Mistake" then
				bad = "denying a clean car was accepted"
			end
		end
	end
	check("12,000 generated cars are fair", bad == nil, bad)
	for _, kind in Rules.Kinds do
		check("fault appears: " .. kind.id, seen[kind.id])
	end
	print(string.format("cars: %d clean, %d bad papers, %d smugglers", roles.Clean, roles.Paperwork, roles.Smuggler))
	check("day 5 bans someone, never home", Rules.forDay(5).banned[1] ~= nil and not table.find(Rules.forDay(5).banned, Config.HomeCountry))
	check("date format", Rules.formatDate(1987 * 360 + 2 * 30 + 4) == "05 MAR 1987", Rules.formatDate(1987 * 360 + 2 * 30 + 4))
end

---------------------------------------------------------------- 2. the real game
server.run(place:GetService("ServerScriptService").Server.Main)
flushErrors("server start")
do
	local function top(part)
		return part.CFrame.Position.Y + part.Size.Y / 2
	end
	check("road sits on top of the ground", top(Workspace.Ground) < 0 and top(Workspace.Checkpoint.Road) > 0.1, top(Workspace.Ground))
	local bump
	for _, column in Mock.voxels do
		if math.abs(column[3]) < 12 and math.abs(column[1]) < 240 and column[2] > -0.5 then
			bump = column[1] .. ", " .. column[2]
		end
	end
	check("no terrain pokes through the road", #Mock.voxels > 0 and bump == nil, bump)
	check("players spawn beside the road", math.abs(Workspace.Spawn.CFrame.Position.Z) > 20, Workspace.Spawn.CFrame.Position)
end
local player = Mock.join("Tester", 1)
Mock.clients[player] = true
local client = Mock.newRealm()
client.run(place:GetService("StarterPlayer").StarterPlayerScripts.Client.Main)
Mock.advance(0.5)
flushErrors("client start")

local checkpoint, vehicles = Workspace.Checkpoint, Workspace.Vehicles
local gui = player.PlayerGui.Checkpoint
local startPrompt = checkpoint.ShiftBoard.StartShift
local lever = checkpoint.SpikeLever.Deploy
dump3d("start")
dumpUi("start", player)

local function latest(remote)
	for i = #Mock.sent, 1, -1 do
		if Mock.sent[i].remote == remote and Mock.sent[i].player == player then
			return Mock.sent[i].args[1], Mock.sent[i]
		end
	end
	return nil
end
local function lastToast(title)
	for i = #Mock.sent, 1, -1 do
		local entry = Mock.sent[i]
		if entry.remote == "Toast" and entry.args[3] == title then
			return true
		end
	end
	return false
end
local function profile()
	return latest("Profile")
end
local function state()
	return latest("State")
end
local function waitFor(phase, limit)
	local stop = Mock.now() + (limit or 40)
	while state().phase ~= phase and Mock.now() < stop do
		Mock.advance(0.1)
	end
	return state().phase == phase
end

-- What a careful human would work out from the screen and the world.
local function visibleCar()
	local model = vehicles.Vehicle
	local color
	for _, entry in Catalog.Colors do
		local c = model.Chassis.Color
		if math.abs(entry.color.R - c.R) + math.abs(entry.color.G - c.G) + math.abs(entry.color.B - c.B) < 0.02 then
			color = entry.name
		end
	end
	return {
		plate = model.FrontPlate.Sign.Label.Text,
		color = color,
		weight = tonumber(string.match(checkpoint.ScaleBoard.Sign.Label.Text, "(%d+) kg")),
	}
end

local function spotsOf(model)
	local spots = {}
	for _, part in model:GetChildren() do
		if part:FindFirstChild("Reach") then
			table.insert(spots, part)
		end
	end
	return spots
end

local dumped = {}
-- style: "perfect", "careless" (approves everything), "slow" (lets runaways go), "chase" (uses spikes)
local function playCar(style)
	if #Mock.errors > 0 then
		print("SCRIPT ERROR\n" .. Mock.errors[1])
		process.exit(1)
	end
	if not waitFor("Inspecting") then
		return "never arrived"
	end
	local model = vehicles.Vehicle
	check("car parked in the bay", (model.Root.CFrame.Position - Vector3.new(0, 0.2, 0)).Magnitude < 0.05, model.Root.CFrame.Position)
	Mock.trigger(model.Window.Papers, player)
	Mock.advance(0.2)
	check("papers panel opens", gui.Papers.Visible)

	local model3d = state().docs.permit.model
	if not dumped[model3d] then
		dumped[model3d] = true
		dump3d("car-" .. model3d)
		dumpUi("papers-" .. model3d, player)
	end

	if style == "careless" then
		Remotes.Decide:FireServer("Approve")
		return
	end

	local found, fled = false, false
	for _, part in spotsOf(model) do
		Mock.trigger(part.Reach.Scan, player)
		Mock.advance(0.3)
		local text = part.Tag:FindFirstChildOfClass("TextLabel").Text
		if text == "UV RESIDUE" and state().phase == "Inspecting" then
			Mock.trigger(part.Reach.Pry, player)
			Mock.advance(0.1)
			found = found or state().evidence
			if state().revving then
				fled = true
				break
			end
		end
		if not dumped.scan and part.Reach:FindFirstChild("Scan") then
			dumped.scan = true
			-- Hold the scan button long enough for the lamp to come up.
			Mock.services.ProximityPromptService.PromptButtonHoldBegan:Fire(part.Reach.Scan)
			Mock.signal(gui.Papers.Close, "Activated"):Fire()
			Mock.advance(1)
			dump3d("scan")
			dumpUi("scan", player)
			Mock.services.ProximityPromptService.PromptButtonHoldEnded:Fire(part.Reach.Scan)
			Mock.services.ProximityPromptService.PromptButtonHoldBegan:Fire(part.Reach.Pry)
			Mock.advance(1)
			dump3d("pry")
			-- The prompt disappears while held, as it does when a panel opens. The crowbar must go away.
			local bar = Workspace.CurrentCamera.ViewModel.PryBar
			check("crowbar is raised while prying", bar.CFrame.Position.Y > -1.5, bar.CFrame.Position)
			part.Reach.Pry.Enabled = false
			Mock.advance(1)
			check("crowbar never gets stuck", bar.CFrame.Position.Y < -4, bar.CFrame.Position)
			part.Reach.Pry.Enabled = true
		end
	end
	if not dumped.evidence and found then
		dumped.evidence = true
		dump3d("evidence")
		dumpUi("evidence", player)
	end

	if fled and style == "chase" then
		check("lever wakes up", lever.Enabled)
		check("car starts running", waitFor("Fleeing", 5))
		Mock.advance(1)
		Mock.trigger(lever, player)
		dump3d("fleeing")
		dumpUi("fleeing", player)
		waitFor("Leaving", 6)
		check("spikes stop the runaway", lastToast("RUNAWAY STOPPED"))
		local x = model.Root.CFrame.Position.X
		check("runaway stops at the strip", math.abs(x - (Config.Road.SpikesX - 7)) < 1, x)
		return "chased"
	elseif fled and style == "slow" then
		waitFor("Fleeing", 5)
		Remotes.Decide:FireServer("Arrest") -- too late, must be ignored
		waitFor("Leaving", 6)
		check("runaway escapes without spikes", lastToast("SMUGGLER ESCAPED"))
		return "escaped"
	end

	local s = state()
	local faults = Rules.findFaults(s.docs, visibleCar(), Rules.forDay(s.day))
	Remotes.Decide:FireServer(if found then "Arrest" elseif #faults > 0 then "Deny" else "Approve")
end

local function playShift(style)
	local before = profile()
	Mock.trigger(startPrompt, player)
	Mock.advance(0.1)
	local cars, chased = state().total, 0
	for _ = 1, cars do
		if playCar(style) == "chased" then
			chased += 1
		end
		Mock.advance(0.1)
		local index = state().index
		local stop = Mock.now() + 30
		while state().phase ~= "Idle" and state().index == index and Mock.now() < stop do
			Mock.advance(0.1)
		end
		if state().phase == "Idle" then
			break
		end
	end
	check(style .. " shift ends", waitFor("Idle"))
	return latest("Report"), before, chased
end

for day = 1, 9 do
	local report, before = playShift("perfect")
	check("day " .. day .. " perfect play makes no mistakes", report.mistakes == 0, report.mistakes)
	check("day " .. day .. " every call is correct", report.correct == report.cars, report.correct .. "/" .. report.cars)
	check("day " .. day .. " completes", report.passed and report.day == day and report.nextDay == day + 1)
	check("day " .. day .. " pays", profile().money == before.money + report.pay and report.pay > 0, report.pay)
	check("report panel shows", gui.Report.Visible)
	if day == 1 then
		dumpUi("report", player)
	elseif day == 4 then
		dumped = {} -- take the paper snapshots again once every document exists
	end
	print(string.format("day %d: %d cars, pay $%d", day, report.cars, report.pay))
	if day == 6 then
		dump3d("late")
	end
	flushErrors("day " .. day)
end
check("progress is saved", Mock.saved.player_1 and Mock.saved.player_1.day == 10)

-- Who runs is random, so keep playing until it has happened.
local chased = 0
for _ = 1, 10 do
	local _, _, count = playShift("chase")
	chased += count
	if chased > 0 then
		break
	end
end
check("runaways happen and can be caught", chased > 0, chased)
flushErrors("chases")

for _ = 1, 10 do
	playShift("slow")
	if lastToast("SMUGGLER ESCAPED") then
		break
	end
end
check("runaways can escape", lastToast("SMUGGLER ESCAPED"))
flushErrors("escapes")

do
	-- Approving everything survives by luck about once in 500 shifts, so allow another go.
	local dayBefore, moneyBefore, report
	for _ = 1, 4 do
		dayBefore, moneyBefore = profile().day, profile().money
		report = playShift("careless")
		check("a shift passes only with fewer than three mistakes", report.passed == (report.mistakes < Config.MaxMistakes), report.mistakes)
		if not report.passed then
			break
		end
	end
	check("three mistakes suspend the shift", not report.passed and report.mistakes == Config.MaxMistakes)
	check("a failed day is not skipped", profile().day == dayBefore)
	check("pay is never negative", report.pay >= 0 and profile().money >= moneyBefore)
	flushErrors("careless")
end

---------------------------------------------------------------- 3. cheating and odd input
do
	local money = profile().money
	for _, junk in { "nope", "Caught", "Escaped", 5, true } do
		Remotes.Decide:FireServer(junk)
		Remotes.Buy:FireServer(junk)
	end
	Remotes.Decide:FireServer()
	Remotes.Buy:FireServer({ uv = 1 })
	Mock.advance(0.2)
	check("junk input changes nothing", profile().money == money and state().phase == "Idle")

	Mock.trigger(startPrompt, player)
	Mock.advance(1)
	Remotes.Decide:FireServer("Approve")
	check("cannot decide while the car is arriving", state().phase == "Arriving")
	waitFor("Inspecting")
	Remotes.Decide:FireServer("Approve")
	check("cannot decide before checking papers", state().phase == "Inspecting")
	Mock.trigger(vehicles.Vehicle.Window.Papers, player)
	Remotes.Decide:FireServer("Arrest")
	Mock.advance(0.1)
	check("cannot arrest without proof", state().phase == "Inspecting")
	player.Character.HumanoidRootPart.CFrame = CFrame.new(300, 3, 0)
	Remotes.Decide:FireServer("Approve")
	Mock.advance(0.1)
	check("cannot decide from far away", state().phase == "Inspecting")
	player.Character.HumanoidRootPart.CFrame = CFrame.new(0, 3, 8)

	-- A friend joins halfway and another leaves.
	local friend = Mock.join("Friend", 2)
	local quitter = Mock.join("Quitter", 3)
	Mock.advance(0.2)
	Mock.leave(quitter)
	for _ = 1, 20 do
		if state().phase == "Idle" then
			break
		end
		if waitFor("Inspecting", 12) then
			local papers = vehicles.Vehicle.Window.Papers
			if papers.Enabled then
				Mock.trigger(papers, friend)
			end
			Remotes.Decide:FireServer("Approve")
			Mock.advance(1)
		end
	end
	check("shift survives players coming and going", waitFor("Idle"))
	check("friend has a profile", Mock.saved.player_2 ~= nil and Mock.saved.player_2.money >= 0)
	Mock.leave(friend)
	flushErrors("odd input")
end

---------------------------------------------------------------- 4. shop
do
	local p = profile()
	local need = server.require(Shared.Upgrades).get("uv").prices[1]
	check("tester can afford an upgrade", p.money >= need, p.money)
	Remotes.Buy:FireServer("uv")
	check("upgrade costs money and applies", profile().upgrades.uv == 1 and profile().money == p.money - need)
	for _ = 1, 10 do
		Remotes.Buy:FireServer("uv")
		Remotes.Buy:FireServer("boots")
	end
	local after = profile()
	check("levels are capped and money stays positive", after.upgrades.uv <= 2 and after.upgrades.boots <= 2 and after.money >= 0)
	local speed = player.Character:FindFirstChildOfClass("Humanoid").WalkSpeed
	check("boots change speed", math.abs(speed - 16 * ({ 1, 1.2, 1.4 })[after.upgrades.boots + 1]) < 0.01, speed)
	Mock.trigger(checkpoint.Locker.OpenShop, player)
	check("shop opens", gui.Shop.Visible)
	dumpUi("shop", player)
	Mock.signal(gui.Side.RulesButton, "Activated"):Fire()
	check("rulebook replaces the shop", gui.Rulebook.Visible and not gui.Shop.Visible)
	dumpUi("rulebook", player)
	flushErrors("shop")
end

---------------------------------------------------------------- 5. saving
do
	local before = profile()
	Mock.leave(player)
	local again = Mock.join("Tester", 1)
	local restored
	for i = #Mock.sent, 1, -1 do
		if Mock.sent[i].remote == "Profile" and Mock.sent[i].player == again then
			restored = Mock.sent[i].args[1]
			break
		end
	end
	check("rejoining restores progress", restored and restored.money == before.money and restored.day == before.day)

	Mock.storeDown = true
	local unlucky = Mock.join("Unlucky", 1)
	Mock.leave(unlucky)
	Mock.storeDown = false
	check("a failed load never overwrites a save", Mock.saved.player_1.money == before.money)
	Mock.saved.player_9 = { money = "lots", day = -4, upgrades = { uv = 99 } }
	Mock.join("Broken", 9)
	flushErrors("saving")
end

---------------------------------------------------------------- 6. nothing secret is ever sent
do
	local leak
	local function scan(value, path)
		if type(value) == "table" then
			for key, inner in value do
				if key == "contraband" or key == "faults" or key == "role" or key == "dirty" or key == "flees" then
					leak = path .. "." .. key
				end
				scan(inner, path .. "." .. tostring(key))
			end
		end
	end
	for _, entry in Mock.sent do
		scan(entry.args, entry.remote)
	end
	check("clients are never told what is hidden", leak == nil, leak)
end

---------------------------------------------------------------- 7. every hiding place can be reached
do
	local VehicleBuilder = server.require(place:GetService("ServerScriptService").Server.VehicleBuilder)
	for _, spec in Catalog.Vehicles do
		local function top(part)
			return part.CFrame.Position.Y + part.Size.Y / 2
		end
		local function bottom(part)
			return part.CFrame.Position.Y - part.Size.Y / 2
		end
		local car = VehicleBuilder.build({ vehicle = { model = spec.model, color = "Red", plate = "AB-1234" }, look = { skin = 1, hair = 1, coat = 1 } }, CFrame.new(), vehicles)
		local roof = car.model:FindFirstChild("CabRoof") or car.model.Roof
		check(spec.model .. " driver fits under the roof", top(car.model.HairTop) < bottom(roof) + 0.05, top(car.model.HairTop) - bottom(roof))
		local reaches = {}
		for id, slot in car.spots do
			local at = (slot.part.CFrame * slot.handle.CFrame).Position
			check(spec.model .. " " .. id .. " is outside the car", math.abs(at.Z) >= 4.4 or math.abs(at.X) >= 9.3, at)
			for other, position in reaches do
				check(spec.model .. ": " .. id .. " and " .. other .. " don't overlap", (position - at).Magnitude > 3.5, (position - at).Magnitude)
			end
			reaches[id] = at
		end
		VehicleBuilder.destroy(car)
	end
end

print(string.format("\n%d passed, %d failed", passed, failed))
process.exit(if failed == 0 then 0 else 1)
