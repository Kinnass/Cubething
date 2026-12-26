-- Builds the checkpoint when the server starts.
-- Swap in your own map later: keep the returned table the same and nothing else changes.
local Lighting = game:GetService("Lighting")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")
local Workspace = game:GetService("Workspace")

local Build = require(script.Parent.Build)
local Config = require(ReplicatedStorage.Shared.Config)

local WorldBuilder = {}

local v3, cf, rgb = Vector3.new, CFrame.new, Color3.fromRGB
local Material = Enum.Material

local CONCRETE = rgb(150, 148, 142)
local STEEL = rgb(92, 98, 104)
local WALL = rgb(186, 176, 152)
local TRIM = rgb(74, 88, 78)
local RED = rgb(178, 44, 38)
local WHITE = rgb(236, 234, 226)

local function road(folder)
	Build.part(folder, "Road", v3(900, 0.3, 26), cf(0, 0.05, 0), rgb(62, 62, 66), Material.Asphalt)
	Build.part(folder, "Bay", v3(30, 0.32, 26), cf(0, 0.07, 0), rgb(104, 102, 98), Material.Concrete)
	for x = -430, 430, 20 do
		if math.abs(x) > 24 then
			Build.part(folder, "Dash", v3(8, 0.06, 0.5), cf(x, 0.23, 0), WHITE)
		end
	end
	for _, z in { -12.4, 12.4 } do
		Build.part(folder, "Edge", v3(900, 0.06, 0.4), cf(0, 0.23, z), WHITE)
	end
	-- Hazard stripes around the inspection bay.
	for i = -3, 3 do
		for _, z in { -11, 11 } do
			Build.part(folder, "Stripe", v3(2.2, 0.06, 1), cf(i * 4, 0.26, z) * CFrame.Angles(0, math.rad(35), 0), rgb(226, 176, 40))
		end
	end
	Build.part(folder, "Apron", v3(76, 0.25, 38), cf(8, 0.06, 32), CONCRETE, Material.Concrete)
end

local function booth(folder)
	local x, z = -6, 26
	Build.part(folder, "BoothFloor", v3(20, 0.5, 14), cf(x, 0.35, z), rgb(110, 92, 70), Material.WoodPlanks)
	Build.part(folder, "BoothBack", v3(20, 10, 0.6), cf(x, 5.5, z + 6.8), WALL, Material.Concrete)
	Build.part(folder, "BoothLeft", v3(0.6, 10, 14), cf(x - 9.8, 5.5, z), WALL, Material.Concrete)
	-- Counter and header leave a wide opening facing the road.
	Build.part(folder, "BoothCounter", v3(20, 3.4, 0.8), cf(x, 2.2, z - 6.7), TRIM, Material.WoodPlanks)
	Build.part(folder, "BoothHeader", v3(20, 2, 0.6), cf(x, 9.5, z - 6.8), WALL, Material.Concrete)
	Build.part(folder, "BoothPost", v3(0.7, 10, 0.7), cf(x + 9.7, 5.5, z - 6.7), TRIM)
	Build.part(folder, "BoothPost", v3(0.7, 10, 0.7), cf(x + 9.7, 5.5, z + 6.7), TRIM)
	Build.part(folder, "BoothRoof", v3(23, 0.8, 17), cf(x, 10.9, z), TRIM, Material.Metal)

	local lamp = Build.part(folder, "BoothLamp", v3(5, 0.3, 1), cf(x, 10.3, z), rgb(255, 232, 190), Material.Neon)
	Build.make("PointLight", { Range = 24, Brightness = 1.2, Color = rgb(255, 226, 180) }, lamp)

	local sign = Build.part(folder, "BoothSign", v3(18, 2.6, 0.4), cf(x, 12.6, z - 7.6), rgb(38, 58, 48))
	Build.sign(sign, Enum.NormalId.Front, Config.CheckpointName .. " CHECKPOINT", WHITE, rgb(38, 58, 48), 30)

	local board = Build.part(folder, "ShiftBoard", v3(6, 4, 0.4), cf(x - 4, 5.4, z + 6.2), rgb(38, 58, 48), Material.Wood)
	Build.sign(board, Enum.NormalId.Front, "SHIFT BOARD", WHITE, rgb(38, 58, 48), 30)
	local locker = Build.part(folder, "Locker", v3(4, 7, 1.6), cf(x + 4.5, 4.1, z + 5.6), STEEL, Material.Metal)
	Build.sign(locker, Enum.NormalId.Front, "GEAR", WHITE, nil, 30)

	return Build.prompt(board, "StartShift", "Shift board", "Start shift", Enum.KeyCode.E, 0.4, 10),
		Build.prompt(locker, "OpenShop", "Equipment locker", "Open", Enum.KeyCode.E, 0, 9)
end

local function gate(folder)
	local x = Config.Road.GateX
	local pivot = cf(x, 4, 14)
	Build.part(folder, "GatePost", v3(1.6, 5, 1.6), cf(x, 2.5, 14), STEEL, Material.Metal)
	Build.part(folder, "GateRest", v3(1.2, 4, 1.2), cf(x, 2, -13.6), STEEL, Material.Metal)

	local arm = Instance.new("Model")
	arm.Name = "GateArm"
	local hinge = Build.part(arm, "Hinge", v3(1, 1, 1), pivot, STEEL, Material.Metal)
	arm.PrimaryPart = hinge
	for i = 0, 6 do
		Build.part(arm, "Bar", v3(0.6, 0.8, 4), pivot * cf(0, 0, -2 - i * 4), if i % 2 == 0 then RED else WHITE)
	end
	arm.Parent = folder

	-- Tween a number and pivot the model, so the arm swings as one piece.
	local angle = Build.make("NumberValue", { Name = "Angle", Value = 0 }, arm)
	angle.Changed:Connect(function(value)
		arm:PivotTo(pivot * CFrame.Angles(math.rad(value), 0, 0))
	end)

	local function swing(target, seconds)
		TweenService:Create(angle, TweenInfo.new(seconds, Enum.EasingStyle.Quad), { Value = target }):Play()
	end
	return {
		open = function()
			swing(80, 0.7)
		end,
		close = function()
			swing(0, 0.7)
		end,
		smash = function()
			swing(100, 0.15)
		end,
	}
end

local function spikes(folder)
	local x = Config.Road.SpikesX
	local strip = Instance.new("Model")
	strip.Name = "SpikeStrip"
	Build.part(strip, "Base", v3(3, 0.2, 24), cf(x, 0.3, 0), rgb(40, 40, 44), Material.Metal)
	local teeth = {}
	for z = -11, 11, 2 do
		table.insert(teeth, Build.part(strip, "Tooth", v3(1.6, 1.6, 0.5), cf(x, -0.6, z) * CFrame.Angles(0, 0, math.rad(45)), rgb(210, 60, 50), Material.Metal, { CanCollide = false }))
	end
	strip.Parent = folder

	local lever = Build.part(folder, "SpikeLever", v3(2, 3.6, 2), cf(Config.Road.LeverX, 1.8, 16), rgb(226, 176, 40), Material.Metal)
	for _, face in { Enum.NormalId.Front, Enum.NormalId.Back, Enum.NormalId.Left } do
		Build.sign(lever, face, "SPIKES", rgb(30, 30, 30), nil, 40)
	end
	Build.part(folder, "LeverKnob", v3(0.5, 1.6, 0.5), cf(Config.Road.LeverX, 4.3, 16) * CFrame.Angles(math.rad(20), 0, 0), RED)
	local prompt = Build.prompt(lever, "Deploy", "Spike strip", "DEPLOY!", Enum.KeyCode.E, 0, 12)
	prompt.Enabled = false

	local function raise(up)
		for _, tooth in teeth do
			local at = tooth.CFrame.Position
			tooth.CFrame = cf(at.X, if up then 0.7 else -0.6, at.Z) * CFrame.Angles(0, 0, math.rad(45))
		end
	end
	return { prompt = prompt, raise = raise }
end

local function scale(folder)
	local post = Build.part(folder, "ScalePost", v3(0.8, 9, 0.8), cf(-13, 4.5, -15), STEEL, Material.Metal)
	post.CanCollide = false
	local board = Build.part(folder, "ScaleBoard", v3(9, 3.4, 0.6), cf(-13, 9.6, -14.2), rgb(24, 26, 28))
	-- Faces the booth, on the far side of the road.
	return Build.sign(board, Enum.NormalId.Back, "SCALE\n---- kg", rgb(255, 170, 60), rgb(24, 26, 28), 40)
end

local function scenery(folder)
	local rng = Random.new(7)

	for _, side in { -1, 1 } do
		for x = -430, 430, 14 do
			if side == -1 or math.abs(x - 8) > 44 then
				Build.part(folder, "FencePost", v3(0.6, 6, 0.6), cf(x, 3, side * 17), STEEL, Material.Metal)
				Build.part(folder, "FenceMesh", v3(14, 4.6, 0.15), cf(x + 7, 3.2, side * 17), rgb(140, 146, 150), Material.DiamondPlate, { Transparency = 0.65 })
			end
		end
	end

	for x = -210, 210, 60 do
		Build.part(folder, "LampPost", v3(0.7, 16, 0.7), cf(x, 8, -19), STEEL, Material.Metal)
		Build.part(folder, "LampArm", v3(0.5, 0.5, 7), cf(x, 16, -15.8), STEEL, Material.Metal)
		local head = Build.part(folder, "LampHead", v3(1.4, 0.4, 2.6), cf(x, 15.7, -12.6), rgb(255, 224, 170), Material.Neon)
		Build.make("SpotLight", { Face = Enum.NormalId.Bottom, Range = 34, Angle = 110, Brightness = 1.5, Color = rgb(255, 220, 160) }, head)
	end

	for _ = 1, 110 do
		local side = if rng:NextNumber() < 0.5 then -1 else 1
		local x, z = rng:NextNumber(-430, 430), side * rng:NextNumber(34, 150)
		if side == -1 or math.abs(x - 8) > 60 or z > 80 then
			local height = rng:NextNumber(9, 19)
			Build.part(folder, "Trunk", v3(1.4, height * 0.4, 1.4), cf(x, height * 0.2, z), rgb(88, 64, 46), Material.Wood)
			for tier = 0, 2 do
				local width = (3 - tier) * height * 0.22 + 1
				Build.part(folder, "Pine", v3(width, height * 0.28, width), cf(x, height * (0.42 + tier * 0.24), z) * CFrame.Angles(0, tier * 0.6, 0), rgb(46, 76 + tier * 8, 56), Material.Grass, { CanCollide = false })
			end
		end
	end

	for i = 0, 15 do
		local side = if i % 2 == 0 then -1 else 1
		local size = rng:NextNumber(90, 150)
		Build.part(folder, "Mountain", v3(size, size, size), cf(-420 + i * 56, -8, side * rng:NextNumber(215, 240)) * CFrame.Angles(math.rad(45), rng:NextNumber(0, 1), math.rad(35)), rgb(112, 118, 122), Material.Slate)
	end

	for _, spec in { { -36, "SLOW DOWN\nCHECKPOINT AHEAD" }, { -70, "HAVE YOUR\nPAPERS READY" } } do
		local x, text = spec[1], spec[2]
		Build.part(folder, "SignPost", v3(0.6, 8, 0.6), cf(x, 4, -15), STEEL, Material.Metal)
		local plate = Build.part(folder, "RoadSign", v3(0.4, 4.6, 8), cf(x - 0.5, 8, -15), rgb(38, 58, 98))
		Build.sign(plate, Enum.NormalId.Left, text, WHITE, rgb(38, 58, 98), 40)
	end
end

function WorldBuilder.build()
	local folder = Instance.new("Folder")
	folder.Name = "Checkpoint"

	road(folder)
	local startPrompt, shopPrompt = booth(folder)
	local gateArm = gate(folder)
	local spikeStrip = spikes(folder)
	local scaleLabel = scale(folder)
	scenery(folder)
	folder.Parent = Workspace

	local vehicles = Instance.new("Folder")
	vehicles.Name = "Vehicles"
	vehicles.Parent = Workspace

	Build.make("Atmosphere", { Density = 0.36, Haze = 1.8, Color = rgb(196, 204, 212), Decay = rgb(120, 128, 140) }, Lighting)

	return {
		startPrompt = startPrompt,
		shopPrompt = shopPrompt,
		gate = gateArm,
		spikes = spikeStrip,
		vehicles = vehicles,
		setScale = function(weight)
			scaleLabel.Text = "SCALE\n" .. (if weight then weight .. " kg" else "---- kg")
		end,
	}
end

return WorldBuilder
