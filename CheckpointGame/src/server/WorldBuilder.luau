-- Builds Grimholt Pass when the server starts.
-- Swap in your own map later: keep the returned table the same and nothing else changes.
local Lighting = game:GetService("Lighting")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")
local Workspace = game:GetService("Workspace")

local Build = require(script.Parent.Build)
local Land = require(script.Parent.Land)
local Npc = require(script.Parent.Npc)
local Props = require(script.Parent.Props)
local VehicleBuilder = require(script.Parent.VehicleBuilder)
local Config = require(ReplicatedStorage.Shared.Config)

local WorldBuilder = {}

local v3, cf, rgb = Vector3.new, CFrame.new, Color3.fromRGB
local Material = Enum.Material
local Upright = Build.Upright
local cylinder, shade = Build.cylinder, Props.shade

local CONCRETE = rgb(142, 140, 134)
local STEEL = rgb(92, 94, 96)
local PLANK = rgb(112, 86, 64)
local DARK_WOOD = rgb(76, 56, 42)
local TRIM = rgb(214, 208, 192)
local RED = rgb(162, 46, 38)
local CREAM = rgb(222, 216, 200)
local RUST = rgb(112, 80, 62)
local GREEN = rgb(48, 74, 60)
local AMBER = rgb(232, 176, 78)
local INK = rgb(28, 26, 26)

local function turn(degrees)
	return CFrame.Angles(0, math.rad(degrees), 0)
end

---------------------------------------------------------------- road and tunnels
local function road(folder)
	local add = Build.kit(folder, cf(0, 0, 0))
	local rng = Random.new(3)
	add("Road", v3(592, 1.6, 24), cf(0, -0.6, 0), rgb(74, 74, 76), Material.Asphalt)
	for x = -290, 290, 20 do
		if math.abs(x) > 26 then
			add("Dash", v3(8, 0.04, 0.42), cf(x, 0.21, 0), rgb(196, 192, 178), Material.Concrete)
		end
	end
	for _, z in { -11.3, 11.3 } do
		add("RoadLine", v3(592, 0.04, 0.3), cf(0, 0.21, z), rgb(188, 184, 170), Material.Concrete)
	end
	-- Patched tarmac and old oil.
	for _ = 1, 26 do
		local x, z = rng:NextNumber(-220, 220), rng:NextNumber(-9, 9)
		add("Patch", v3(rng:NextNumber(3, 9), 0.03, rng:NextNumber(2, 5)), cf(x, 0.2, z) * turn(rng:NextNumber(-20, 20)), rgb(58, 58, 60), Material.Asphalt)
	end

	-- The inspection bay is a worn concrete pad cut into slabs.
	for i = -2, 2 do
		for k = -1, 1 do
			add("Slab", v3(6.3, 1.6, 7.8), cf(i * 6.4, -0.57, k * 7.9), shade(CONCRETE, rng:NextNumber(-0.16, 0.04)), Material.Concrete)
		end
	end
	for i = -5, 5 do
		for _, z in { -11.2, 11.2 } do
			add("Stripe", v3(1.5, 0.03, 0.7), cf(i * 2.8, 0.24, z) * turn(38), rgb(196, 152, 44), Material.Concrete)
		end
	end
	for _ = 1, 7 do
		local size = rng:NextNumber(1.2, 3.4)
		add("Oil", v3(0.02, size, size), cf(rng:NextNumber(-13, 13), 0.24, rng:NextNumber(-8, 8)) * Upright, rgb(48, 44, 42), Material.Slate, cylinder({ Transparency = 0.35 }))
	end
	-- A path from the yard to the bay.
	for i = 0, 5 do
		add("Paving", v3(4.4, 0.5, 3.2), cf(7 + (i % 2) * 0.5, 0.02, 15.5 + i * 3.5) * turn(rng:NextNumber(-5, 5)), shade(CONCRETE, rng:NextNumber(-0.18, 0)), Material.Concrete)
	end
end

local function tunnel(folder, side)
	local add = Build.kit(folder, cf(side * Land.TunnelX, 0, 0) * turn(if side > 0 then 0 else 180))
	local stone = rgb(120, 116, 108)
	for _, z in { -20, 20 } do
		add("Portal", v3(5, 27, 13), cf(0, 13, z), stone, Material.Cobblestone)
		add("PortalPost", v3(5.6, 18, 1.6), cf(0, 9, z * 0.72), CONCRETE, Material.Concrete)
	end
	add("Portal", v3(5, 9, 28), cf(0, 22, 0), stone, Material.Cobblestone)
	add("PortalLip", v3(6, 1.4, 54), cf(0, 26.8, 0), CONCRETE, Material.Concrete)
	add("PortalArch", v3(5.6, 1.3, 30.4), cf(0, 17.9, 0), CONCRETE, Material.Concrete)
	for _, z in { -13.6, 13.6 } do
		add("Lining", v3(46, 18, 0.8), cf(24, 9, z), rgb(70, 68, 66), Material.Concrete)
	end
	add("Lining", v3(46, 0.8, 28), cf(24, 17.6, 0), rgb(60, 58, 56), Material.Concrete)
	add("TunnelEnd", v3(0.6, 18, 28), cf(46.6, 9, 0), rgb(10, 10, 12))
	for i = 0, 1 do
		local lamp = add("TunnelLamp", v3(2.4, 0.3, 0.7), cf(6 + i * 16, 17, 0), AMBER, Material.Neon)
		Build.make("PointLight", { Range = 20, Brightness = 0.9, Color = AMBER }, lamp)
	end
	local sign = add("PortalSign", v3(0.2, 2.4, 14), cf(-2.65, 21.6, 0), stone, Material.Concrete)
	Build.sign(sign, Enum.NormalId.Left, Config.CheckpointName, rgb(64, 60, 56), nil, 30)
end

---------------------------------------------------------------- the canopy over the bay
local function canopy(folder)
	local add = Build.kit(folder, cf(0, 0, 0))
	local yellow = rgb(178, 140, 56)
	for _, x in { -12.5, 12.5 } do
		for _, z in { -14.6, 14.6 } do
			add("CanopyFoot", v3(2.2, 0.9, 2.2), cf(x, 0.45, z), CONCRETE, Material.Concrete)
			add("CanopyPost", v3(0.9, 14.4, 0.9), cf(x, 7.6, z), yellow, Material.CorrodedMetal)
			local lean = if z > 0 then 1 else -1
			Build.bar(add, "CanopyBrace", v3(x, 11.6, z), v3(x, 14.6, z - lean * 3.4), 0.5, yellow, Material.CorrodedMetal)
		end
		add("CanopyBeam", v3(0.8, 0.9, 33), cf(x, 14.9, 0), RUST, Material.CorrodedMetal)
	end
	for _, z in { -14.6, -5, 5, 14.6 } do
		add("CanopyBeam", v3(29, 0.7, 0.6), cf(0, 15.5, z), RUST, Material.CorrodedMetal)
	end
	add("CanopyRoof", v3(31, 0.24, 35), cf(0, 16, 0) * CFrame.Angles(0.03, 0, 0), shade(RUST, -0.15), Material.CorrodedMetal)
	for i = -10, 10 do
		add("CanopyRib", v3(0.5, 0.3, 35.2), cf(i * 1.5, 16.12, 0) * CFrame.Angles(0.03, 0, 0), if i % 3 == 0 then shade(RUST, 0.1) else rgb(120, 108, 98), Material.CorrodedMetal)
	end
	for _, z in { -17.5, 17.5 } do
		add("CanopyEdge", v3(31.2, 0.9, 0.3), cf(0, 15.9 - z * 0.03, z), rgb(140, 116, 84), Material.CorrodedMetal)
	end
	Props.tire(folder, cf(-6, 16.7, 14))
	Props.tire(folder, cf(-3.6, 16.6, 15) * turn(40))
	Props.tire(folder, cf(-4.8, 17.6, 14.5) * turn(20))
	for _, x in { -7.5, 7.5 } do
		for _, z in { -6.5, 6.5 } do
			Props.lamp(folder, cf(x, 15.2, z))
		end
	end

	local board = add("CanopySign", v3(20, 2.4, 0.3), cf(0, 17.4, 17.7), GREEN, Material.Metal)
	Build.sign(board, Enum.NormalId.Back, Config.CheckpointName .. "  BORDER CONTROL", CREAM, GREEN, 30)
	local stop = add("StopSign", v3(0.3, 2.4, 16), cf(-15.7, 17.2, 0), GREEN, Material.Metal)
	Build.sign(stop, Enum.NormalId.Left, "STOP  ·  BORDER CONTROL", CREAM, GREEN, 30)
end

local function scale(folder)
	local add = Build.kit(folder, cf(0, 0, 0))
	for _, x in { -7.2, 0.2 } do
		add("ScalePost", v3(0.5, 9, 0.5), cf(x, 4.5, -15.4), STEEL, Material.CorrodedMetal)
	end
	add("ScaleCase", v3(9, 3.4, 0.9), cf(-3.5, 9.6, -15.3), rgb(66, 74, 66), Material.Metal)
	add("ScaleHood", v3(9.4, 0.2, 1.8), cf(-3.5, 11.4, -14.9), STEEL, Material.CorrodedMetal)
	local board = add("ScaleBoard", v3(8.2, 2.6, 0.1), cf(-3.5, 9.6, -14.8), rgb(20, 20, 20))
	-- Faces the yard, above the roof of any car.
	return Build.sign(board, Enum.NormalId.Back, "SCALE\n---- kg", rgb(255, 160, 50), rgb(20, 20, 20), 40, Enum.Font.RobotoMono)
end

---------------------------------------------------------------- the cabin
-- A wall along X with rectangular holes: { x0, x1, y0, y1 }, measured from the left end.
local function wall(add, at, length, height, color, material, holes)
	local thickness = 0.5
	local x = 0
	local function fill(x0, x1, y0, y1)
		if x1 - x0 > 0.01 and y1 - y0 > 0.01 then
			add("Wall", v3(x1 - x0, y1 - y0, thickness), at * cf((x0 + x1) / 2, (y0 + y1) / 2, 0), color, material)
		end
	end
	for _, hole in holes do
		fill(x, hole[1], 0, height)
		fill(hole[1], hole[2], 0, hole[3])
		fill(hole[1], hole[2], hole[4], height)
		x = hole[2]
	end
	fill(x, length, 0, height)
end

local function window(add, at, width, height)
	add("Pane", v3(width, height, 0.08), at, rgb(150, 172, 178), Material.Glass, { Transparency = 0.7, Reflectance = 0.1, CastShadow = false })
	for _, side in { -1, 1 } do
		add("WindowFrame", v3(0.34, height + 0.6, 0.72), at * cf(side * (width / 2 + 0.1), 0, 0), TRIM, Material.Wood)
		add("WindowFrame", v3(width + 0.9, 0.34, 0.8), at * cf(0, side * (height / 2 + 0.1), 0), TRIM, Material.Wood)
		add("Curtain", v3(width * 0.2, height, 0.12), at * cf(side * width * 0.38, 0, 0.42), rgb(206, 194, 168), Material.Fabric)
	end
	add("Muntin", v3(0.14, height, 0.2), at, TRIM, Material.Wood)
	add("Muntin", v3(width, 0.14, 0.2), at * cf(0, height * 0.16, 0), TRIM, Material.Wood)
end

local function cabin(folder)
	-- Local axes: the porch and door face +X, toward the yard. The road is on -Z.
	local at = cf(-32, 0, 34)
	local add = Build.kit(folder, at)
	local length, depth, height, floor = 22, 16, 9.4, 0.8
	local left, front = -length / 2, -depth / 2

	add("CabinBase", v3(length + 0.6, floor, depth + 0.6), cf(0, floor / 2 - 0.05, 0), CONCRETE, Material.Cobblestone)
	add("CabinFloor", v3(length, 0.12, depth), cf(0, floor, 0), rgb(124, 92, 64), Material.WoodPlanks)

	wall(add, cf(left, floor, front), length, height, PLANK, Material.WoodPlanks, { { 3, 9, 2.6, 6.6 }, { 13, 19, 2.6, 6.6 } })
	window(add, cf(left + 6, floor + 4.6, front), 6, 4)
	window(add, cf(left + 16, floor + 4.6, front), 6, 4)
	wall(add, cf(left, floor, -front), length, height, PLANK, Material.WoodPlanks, {})
	wall(add, cf(left, floor, -front) * turn(90), depth, height, PLANK, Material.WoodPlanks, { { 5, 10.5, 2.6, 6.6 } })
	window(add, cf(left, floor + 4.6, -front - 7.75) * turn(90), 5.5, 4)
	wall(add, cf(-left, floor, -front) * turn(90), depth, height, PLANK, Material.WoodPlanks, { { 4.4, 9.2, 0, 7.8 } })
	-- Door frame, and a door left standing open.
	local doorZ = -front - 6.8
	for _, z in { doorZ - 2.5, doorZ + 2.5 } do
		add("DoorFrame", v3(0.8, 8, 0.36), cf(-left, floor + 4, z), TRIM, Material.Wood)
	end
	add("DoorFrame", v3(0.8, 0.4, 5.4), cf(-left, floor + 8, doorZ), TRIM, Material.Wood)
	add("Door", v3(4.6, 7.6, 0.24), cf(-left + 2.3, floor + 3.9, doorZ + 2.75), rgb(70, 92, 78), Material.WoodPlanks)
	add("DoorKnob", v3(0.3, 0.3, 0.7), cf(-left + 4.2, floor + 3.7, doorZ + 2.75), rgb(186, 152, 74), Material.Metal)
	for _, x in { left, -left } do
		for _, z in { front, -front } do
			add("CornerPost", v3(0.7, height, 0.7), cf(x, floor + height / 2, z), DARK_WOOD, Material.Wood)
		end
	end

	-- Gable roof with its ridge along X, reaching out over the porch.
	local rise, over = 5.2, 1.7
	local run = depth / 2 + over
	local slope = math.sqrt(run * run + rise * rise)
	local pitch = math.atan2(rise, run)
	local eaves = floor + height - rise * over / (depth / 2 + over) * 0.6
	for _, side in { -1, 1 } do
		local middle = cf(3, eaves + rise / 2 + 0.2, side * run / 2) * CFrame.Angles(side * pitch, 0, 0)
		add("Roof", v3(length + 9, 0.4, slope + 0.3), middle, rgb(92, 56, 46), Material.RoofShingles)
		add("RoofEdge", v3(length + 9.2, 0.6, 0.3), cf(3, eaves + 0.1, side * run), DARK_WOOD, Material.Wood)
		add("Gutter", v3(length + 9, 0.5, 0.5), cf(3, eaves - 0.25, side * (run + 0.25)), rgb(104, 72, 56), Material.CorrodedMetal, cylinder())
		-- Triangular gable walls. A wedge is tallest at its +Z edge.
		local gable = rise * (depth / 2) / run
		for _, x in { left + 0.02, -left - 0.02 } do
			add("Gable", v3(0.5, gable, depth / 2), cf(x, floor + height + gable / 2 - 0.05, side * depth / 4) * turn(if side > 0 then 180 else 0), PLANK, Material.WoodPlanks, { Class = "WedgePart" })
		end
	end
	add("Ridge", v3(length + 9.2, 0.5, 0.9), cf(3, eaves + rise + 0.35, 0), DARK_WOOD, Material.Wood)
	add("Ceiling", v3(length - 0.4, 0.2, depth - 0.4), cf(0, floor + height - 0.1, 0), rgb(150, 132, 108), Material.WoodPlanks)
	add("Chimney", v3(2, 6, 2), cf(-6, eaves + 5, 3.6), rgb(132, 74, 58), Material.Brick)
	add("ChimneyCap", v3(2.6, 0.4, 2.6), cf(-6, eaves + 8.1, 3.6), CONCRETE, Material.Concrete)
	add("Downpipe", v3(9, 0.4, 0.4), cf(-left - 0.2, 5.2, front - 0.5) * Upright, rgb(104, 72, 56), Material.CorrodedMetal, cylinder())

	-- Porch
	add("PorchDeck", v3(6.4, 0.7, depth), cf(-left + 3.4, 0.4, 0), rgb(116, 88, 62), Material.WoodPlanks)
	add("PorchStep", v3(1.4, 0.36, 5), cf(-left + 7.2, 0.16, doorZ), CONCRETE, Material.Concrete)
	for _, z in { front + 0.4, -front - 0.4 } do
		add("PorchPost", v3(0.5, 9, 0.5), cf(-left + 6.2, 5.2, z), DARK_WOOD, Material.Wood)
	end
	for _, y in { 1.9, 3.1 } do
		add("PorchRail", v3(0.24, 0.3, 8), cf(-left + 6.2, y, front + 4.4), DARK_WOOD, Material.Wood)
		add("PorchRail", v3(5.6, 0.3, 0.24), cf(-left + 3.4, y, front + 0.4), DARK_WOOD, Material.Wood)
	end
	local porchLamp = Props.lamp(folder, at * cf(-left + 3.4, eaves + 1.4, doorZ))
	porchLamp.Name = "PorchBulb"

	-- Inside
	add("Rug", v3(9, 0.06, 6), cf(2, floor + 0.09, 0.5), rgb(128, 52, 46), Material.Carpet)
	add("RugInner", v3(7.6, 0.07, 4.6), cf(2, floor + 0.095, 0.5), rgb(178, 142, 88), Material.Carpet)
	Props.lamp(folder, at * cf(2, floor + height - 0.2, 0))
	Props.lamp(folder, at * cf(-6, floor + height - 0.2, 0))

	local back = -front - 0.36
	local board = add("ShiftBoard", v3(5.4, 3.8, 0.24), cf(4.4, floor + 4.7, back), rgb(116, 84, 56), Material.Wood)
	add("BoardFrame", v3(5.8, 4.2, 0.14), cf(4.4, floor + 4.7, back + 0.08), DARK_WOOD, Material.Wood)
	Build.sign(board, Enum.NormalId.Front, "SHIFT\nBOARD", CREAM, GREEN, 40)
	for i, note in { { -3.6, 0.7, 0.12 }, { -3.2, -0.9, -0.08 }, { -4.4, -0.2, 0.05 } } do
		add("Note", v3(0.9, 1.2, 0.04), cf(4.4 + note[1], floor + 4.7 + note[2], back + 0.1) * CFrame.Angles(0, 0, note[3]), if i == 2 then rgb(224, 204, 130) else rgb(230, 224, 206), Material.Fabric)
	end

	local locker = add("Locker", v3(3.8, 7, 1.8), cf(-3, floor + 3.55, back - 0.8), rgb(84, 100, 96), Material.Metal)
	Build.sign(locker, Enum.NormalId.Front, "\nGEAR\n\n\n", CREAM, nil, 30)
	add("LockerSeam", v3(0.06, 6.6, 0.04), cf(-3, floor + 3.55, back - 1.72), INK)
	for _, side in { -1, 1 } do
		add("LockerHandle", v3(0.14, 0.8, 0.16), cf(-3 + side * 0.36, floor + 3.6, back - 1.78), STEEL, Material.Metal)
		for i = 0, 2 do
			add("LockerVent", v3(1.1, 0.08, 0.04), cf(-3 + side * 0.96, floor + 6 + i * 0.24, back - 1.72), INK)
		end
	end

	-- Desk by the front windows
	add("DeskTop", v3(6.4, 0.24, 2.8), cf(4.6, floor + 3, front + 2.2), rgb(122, 84, 54), Material.Wood)
	for _, x in { 2, 7.2 } do
		add("DeskSide", v3(1.1, 2.9, 2.5), cf(x, floor + 1.5, front + 2.2), rgb(104, 72, 46), Material.Wood)
	end
	add("Radio", v3(1.5, 0.9, 0.7), cf(6.8, floor + 3.6, front + 1.6), rgb(120, 78, 50), Material.Wood)
	add("RadioDial", v3(0.05, 0.44, 0.44), cf(7.1, floor + 3.6, front + 1.98) * Build.Sideways, rgb(232, 206, 140), Material.Neon, cylinder())
	add("RadioMesh", v3(0.7, 0.6, 0.04), cf(6.5, floor + 3.6, front + 1.96), INK, Material.Fabric)
	add("Ledger", v3(1.2, 0.2, 1.5), cf(4.4, floor + 3.22, front + 2.2) * turn(12), rgb(112, 44, 48), Material.Leather)
	add("Papers", v3(0.9, 0.05, 1.2), cf(3, floor + 3.15, front + 2.3) * turn(-9), rgb(232, 226, 208), Material.Fabric)
	add("Mug", v3(0.5, 0.42, 0.42), cf(5.7, floor + 3.36, front + 2.7) * Upright, rgb(62, 88, 118), Material.Plastic, cylinder())
	add("ChairSeat", v3(1.9, 0.24, 1.8), cf(4.5, floor + 1.9, front + 4.9), rgb(104, 72, 46), Material.Wood)
	add("ChairBack", v3(1.9, 2.2, 0.2), cf(4.5, floor + 3.2, front + 5.75), rgb(104, 72, 46), Material.Wood)
	for _, x in { 3.7, 5.3 } do
		for _, z in { 4.2, 5.6 } do
			add("ChairLeg", v3(0.2, 1.8, 0.2), cf(x, floor + 0.95, front + z), DARK_WOOD, Material.Wood)
		end
	end

	-- Stove, shelf and wall map
	add("Stove", v3(2.4, 3.2, 2.2), cf(left + 2, floor + 1.7, -front - 2.2), rgb(46, 44, 44), Material.Metal)
	add("StoveFire", v3(0.1, 0.8, 1), cf(left + 3.22, floor + 1.4, -front - 2.2), rgb(255, 130, 44), Material.Neon)
	add("StovePipe", v3(6.2, 0.6, 0.6), cf(left + 1.8, floor + 6.2, -front - 2.2) * Upright, rgb(52, 50, 50), Material.Metal, cylinder())
	add("Shelf", v3(0.9, 0.2, 5), cf(left + 0.8, floor + 5.4, front + 3), DARK_WOOD, Material.Wood)
	for i = 0, 5 do
		add("Binder", v3(0.7, 1.2, 0.44), cf(left + 0.8, floor + 6.1, front + 1.2 + i * 0.5), ({ rgb(120, 52, 46), rgb(58, 82, 108), rgb(84, 98, 66) })[i % 3 + 1], Material.Leather)
	end
	local map = add("WallMap", v3(5, 3.4, 0.08), cf(-7.6, floor + 5.2, back + 0.05), rgb(204, 194, 160), Material.Fabric)
	Build.sign(map, Enum.NormalId.Front, "VELDMARK", rgb(96, 84, 60), nil, 24)
	add("MapRoad", v3(4.4, 0.08, 0.1), cf(-7.6, floor + 4.5, back + 0.03) * CFrame.Angles(0, 0, 0.2), RED)

	-- Outside corner clutter
	Props.barrel(folder, at * cf(-left + 1.4, 0, front - 2.4), rgb(48, 84, 122))
	Props.barrel(folder, at * cf(-left - 1.4, 0, front - 2), rgb(120, 58, 46))
	Props.crate(folder, at * cf(-left - 4.4, 0, front - 2) * turn(14), v3(2.8, 2.4, 2.6), rgb(128, 98, 66))
	Props.jerrycan(folder, at * cf(-left - 4.6, 2.5, front - 2.1) * turn(24), rgb(158, 48, 40))
	Props.jerrycan(folder, at * cf(-left - 6.8, 0, front - 2.6) * turn(-30), rgb(196, 158, 48))
	Props.bench(folder, at * cf(3, 0, front - 1.6))

	return Build.prompt(board, "StartShift", "Shift board", "Start shift", Enum.KeyCode.E, 0.4, 9),
		Build.prompt(locker, "OpenShop", "Equipment locker", "Open", Enum.KeyCode.E, 0, 9)
end

---------------------------------------------------------------- gate, spikes and holding cell
local function gate(folder)
	local x = Config.Road.GateX
	local pivot = cf(x, 4, 13.6)
	local add = Build.kit(folder, cf(0, 0, 0))
	add("GateBox", v3(1.9, 4.6, 1.9), cf(x, 2.3, 14.2), rgb(178, 140, 56), Material.CorrodedMetal)
	add("GateCap", v3(2.2, 0.3, 2.2), cf(x, 4.75, 14.2), STEEL, Material.Metal)
	add("GateRest", v3(0.5, 3.8, 0.5), cf(x, 1.9, -12.8), STEEL, Material.CorrodedMetal)
	add("GateFork", v3(0.7, 0.3, 1.2), cf(x, 3.6, -12.8), STEEL, Material.CorrodedMetal)

	local arm = Instance.new("Model")
	arm.Name = "GateArm"
	local hinge = Build.part(arm, "Hinge", v3(1, 1, 1), pivot, STEEL, Material.Metal)
	arm.PrimaryPart = hinge
	for i = 0, 8 do
		Build.part(arm, "Bar", v3(3, 0.6, 0.6), pivot * cf(0, 0, -1.6 - i * 3) * Build.Sideways, if i % 2 == 0 then RED else CREAM, Material.Metal, cylinder())
	end
	Build.part(arm, "Counterweight", v3(1.4, 1.4, 1.4), pivot * cf(0, 0, 2), INK, Material.Metal)
	for _, z in { -9, -14 } do
		Build.part(arm, "Reflector", v3(0.8, 0.8, 0.3), pivot * cf(0, 0, z), rgb(220, 60, 40), Material.Neon)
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
			swing(80, 0.8)
		end,
		close = function()
			swing(0, 0.8)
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
	Build.part(strip, "Base", v3(3, 0.16, 23), cf(x, 0.26, 0), rgb(40, 40, 42), Material.DiamondPlate)
	local teeth = {}
	for z = -11, 11, 2 do
		table.insert(teeth, Build.part(strip, "Tooth", v3(1.5, 1.5, 0.4), cf(x, -0.6, z) * CFrame.Angles(0, 0, math.rad(45)), rgb(176, 178, 180), Material.Metal, { CanCollide = false }))
	end
	strip.Parent = folder

	local leverX = Config.Road.LeverX
	local add = Build.kit(folder, cf(leverX, 0, 15.4))
	local lever = add("SpikeLever", v3(2.2, 3.4, 1.8), cf(0, 1.8, 0), rgb(206, 162, 44), Material.CorrodedMetal)
	for _, face in { Enum.NormalId.Front, Enum.NormalId.Back, Enum.NormalId.Left } do
		Build.sign(lever, face, "SPIKES", INK, nil, 40)
	end
	add("LeverPlinth", v3(3, 0.5, 2.6), cf(0, 0.25, 0), CONCRETE, Material.Concrete)
	add("LeverRod", v3(0.24, 2, 0.24), cf(0, 4.2, 0) * CFrame.Angles(0.35, 0, 0), STEEL, Material.Metal)
	add("LeverKnob", v3(0.7, 0.7, 0.7), cf(0, 5.1, 0.34), RED, Material.Plastic, { Shape = Enum.PartType.Ball })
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

-- Arrested smugglers wait here until the shift ends.
local function holdingCell(folder)
	local at = cf(43, 0, 38)
	local add = Build.kit(folder, at)
	local plaster = rgb(162, 158, 146)
	add("CellFloor", v3(15, 0.5, 13), cf(0, 0.2, 0), rgb(150, 96, 70), Material.CeramicTiles)
	add("CellBack", v3(0.6, 10, 13), cf(7.2, 5.2, 0), plaster, Material.Concrete)
	for _, z in { -6.2, 6.2 } do
		add("CellSide", v3(14.6, 10, 0.6), cf(0, 5.2, z), plaster, Material.Concrete)
		add("CellDado", v3(13.9, 3.6, 0.08), cf(0.2, 2.2, z * 0.945), rgb(76, 100, 98), Material.Plaster)
	end
	add("CellDado", v3(0.08, 3.6, 11.8), cf(6.86, 2.2, 0), rgb(76, 100, 98), Material.Plaster)
	add("CellRoof", v3(17, 0.6, 15), cf(-0.2, 10.4, 0), rgb(112, 104, 96), Material.CorrodedMetal)
	for i = 0, 15 do
		add("CellBar", v3(9.6, 0.24, 0.24), cf(-6.8, 5.2, -5.6 + i * 0.75) * Upright, rgb(108, 80, 62), Material.CorrodedMetal, cylinder())
	end
	for _, y in { 0.7, 4.2, 9.8 } do
		add("CellRail", v3(0.34, 0.3, 12), cf(-6.8, y, 0), rgb(96, 70, 54), Material.CorrodedMetal)
	end
	add("CellLock", v3(0.5, 0.9, 0.7), cf(-7, 4.2, 1.9), STEEL, Material.Metal)
	add("Bunk", v3(3, 0.3, 11), cf(5.2, 1.9, 0), rgb(112, 84, 58), Material.WoodPlanks)
	for _, z in { -5, 0, 5 } do
		add("BunkLeg", v3(2.6, 1.6, 0.3), cf(5.2, 1.1, z), DARK_WOOD, Material.Wood)
	end
	Props.lamp(folder, at * cf(-1, 10.1, 0))
	local sign = add("CellSign", v3(0.2, 1.5, 7), cf(-8.6, 9.6, 0), GREEN, Material.Metal)
	Build.sign(sign, Enum.NormalId.Left, "HOLDING CELL", CREAM, GREEN, 40)

	local prisoners = Instance.new("Folder")
	prisoners.Name = "Prisoners"
	prisoners.Parent = folder
	local places = {
		{ at * cf(4.6, 2.42, -2.6) * turn(90), "Sit" },
		{ at * cf(1.4, 0.46, 2.8) * turn(70), "Stand" },
		{ at * cf(-1.6, 0.46, -3.6) * turn(105), "Stand" },
	}
	local count = 0
	return {
		add = function(look)
			count += 1
			local place = places[(count - 1) % #places + 1]
			local name = "Prisoner" .. (count - 1) % #places
			local old = prisoners:FindFirstChild(name)
			if old then
				old:Destroy()
			end
			local model = Instance.new("Model")
			model.Name = name
			Npc.build(Build.kit(model, cf(0, 0, 0)), place[1], look, "Prisoner", place[2])
			model.Parent = prisoners
		end,
		clear = function()
			prisoners:ClearAllChildren()
			count = 0
		end,
	}
end

-- Everything seized during a shift ends up on this table.
local function evidenceTable(folder)
	local at = cf(19, 0, 27)
	Props.table(folder, at, 13)
	local add = Build.kit(folder, at)
	local sign = add("EvidenceSign", v3(5.4, 1.2, 0.14), cf(0, 2.1, -1.98), GREEN, Material.Metal)
	Build.sign(sign, Enum.NormalId.Front, "SEIZED GOODS", CREAM, GREEN, 40)
	local back = add("EvidenceSign", v3(5.4, 1.2, 0.14), cf(0, 2.1, 1.98), GREEN, Material.Metal)
	Build.sign(back, Enum.NormalId.Back, "SEIZED GOODS", CREAM, GREEN, 40)

	local goods = Instance.new("Folder")
	goods.Name = "Goods"
	goods.Parent = folder
	local count = 0
	return {
		add = function(item)
			local slot = count % 10
			count += 1
			if slot == 0 then
				goods:ClearAllChildren()
			end
			local x, z = (slot % 5 - 2) * 2.5, (slot // 5) * 1.7 - 0.85
			Props.goods(goods, at * cf(x, 3.1, z) * turn(slot * 23 % 30 - 15), item.name)
		end,
		clear = function()
			goods:ClearAllChildren()
			count = 0
		end,
	}
end

---------------------------------------------------------------- everything around it
local function guard(folder, at, pose, look)
	local model = Instance.new("Model")
	model.Name = "Guard"
	Npc.build(Build.kit(model, cf(0, 0, 0)), at, look, "Guard", pose)
	model.Parent = folder
end

local function yard(folder)
	Props.sentryHut(folder, cf(23.5, 0, 17.6) * turn(8))
	Props.flag(folder, cf(-17.5, 0, 19), 24)
	Props.mailbox(folder, cf(-17, 0, 45) * turn(-60))
	Props.billboard(folder, cf(70, 0, 25) * turn(72), "WELCOME TO\nVELDMARK\n")

	for i, entry in { { 26, -15.6, 4 }, { 36, -15.8, -3 }, { 46, -15.4, 2 }, { 45, 15.8, -2 }, { -24, -15.6, 0 }, { -34, -15.8, 3 } } do
		Props.barrier(folder, cf(entry[1], 0, entry[2]) * turn(entry[3]))
		if i % 2 == 0 then
			Props.cone(folder, cf(entry[1] + 5.6, 0, entry[2] * 0.93))
		end
	end
	for _, p in { { -15.5, 12.4 }, { -15.5, -12.4 }, { 15.4, -12.2 } } do
		Props.cone(folder, cf(p[1], 0.2, p[2]))
	end

	-- Unloading area beside the evidence table
	local pallets = { { 5, 41, 8 }, { 29, 47.5, -12 }, { 29.5, 29.5, 20 }, { 3, 31, -6 } }
	for _, p in pallets do
		Props.pallet(folder, cf(p[1], 0, p[2]) * turn(p[3]))
	end
	local function on(i, x, y, z, spin)
		return cf(pallets[i][1], 0.52, pallets[i][2]) * turn(pallets[i][3]) * cf(x, y, z) * turn(spin or 0)
	end
	Props.hay(folder, on(1, 0, 0, -1, 0))
	Props.hay(folder, on(1, 0, 0, 1, 0))
	Props.hay(folder, on(1, 0.2, 1.7, 0, 6))
	Props.crate(folder, on(2, 0, 0, 0, 4), v3(3.6, 2.6, 3.2), rgb(78, 104, 106), "CHEESE")
	Props.crate(folder, on(2, 0.2, 2.66, 0.1, -12), v3(2.6, 1.8, 2.4), rgb(134, 58, 44), "FRAGILE")
	Props.barrel(folder, on(3, -1, 0, -0.9), rgb(66, 100, 70), rgb(196, 190, 176))
	Props.barrel(folder, on(3, 1.1, 0, 0.9), rgb(66, 100, 70), rgb(196, 190, 176))
	for i = 0, 3 do
		Props.sack(folder, on(4, (i % 2) * 1.7 - 0.8, 0, (i // 2) * 1.5 - 0.7, i * 20), rgb(172, 150, 112))
	end

	local plain = { skin = 1, hair = 1, coat = 1, beard = false, glasses = false, hat = true }
	guard(folder, cf(19.4, 0.1, 17) * turn(35), "Stand", { skin = 2, hair = 3, coat = 1, beard = false, glasses = false })
	guard(folder, cf(24.5, 0.1, 31.5) * turn(28), "Stand", { skin = 4, hair = 3, coat = 1, beard = true, glasses = false })
	guard(folder, cf(-30, 1.86, 24.4), "Sit", plain)

	local patrol = VehicleBuilder.parked("Sedan", "White", "BC-0007", cf(-8, 0.05, 47) * turn(28), folder)
	patrol("PatrolStripe", v3(16.5, 0.5, 7.42), cf(0, 2.75, 0), rgb(44, 72, 116), Material.Metal)
	patrol("LightBar", v3(0.9, 0.5, 4), cf(-0.4, 7.6, 0), rgb(56, 96, 190), Material.Glass, { Reflectance = 0.2 })
end

local function lines(folder)
	local tops = {}
	for i, x in { -196, -132, -68, -21, 43, 107, 171, 228 } do
		local z = -23.5
		Props.pole(folder, cf(x, Land.heightAt(x, z) - 0.3, z), 26)
		tops[i] = v3(x, Land.heightAt(x, z) + 25, z)
	end
	for i = 2, #tops do
		for _, z in { -2.3, 0, 2.3 } do
			Props.wire(folder, tops[i - 1] + v3(0, 0, z), tops[i] + v3(0, 0, z), 2.2)
		end
	end
	Props.wire(folder, tops[4] + v3(0, 0, 2.3), v3(-29, 14.6, 34), 1.4)
	Props.fence(folder, -232, 232, -20)
	Props.fence(folder, 58, 232, 20)
	Props.fence(folder, -232, -56, 20)
end

local function forest(folder)
	local rng = Random.new(11)
	local trees = Instance.new("Folder")
	trees.Name = "Forest"

	local function clear(x, z)
		return math.abs(z) > 28 and not (z > 0 and z < 62 and math.abs(x) < 62)
	end
	local function plant(count, nearZ, farZ, tiers, minHeight, maxHeight)
		local planted, tries = 0, 0
		while planted < count and tries < count * 8 do
			tries += 1
			local side = if rng:NextNumber() < 0.5 then -1 else 1
			local x, z = rng:NextNumber(-245, 245), side * rng:NextNumber(nearZ, farZ)
			local y = Land.heightAt(x, z)
			local steep = math.abs(Land.heightAt(x + 3, z) - y) + math.abs(Land.heightAt(x, z + 3) - y)
			if clear(x, z) and steep < 5.5 and y < 96 then
				Props.pine(trees, cf(x, y - 0.6, z), rng:NextNumber(minHeight, maxHeight), tiers, rng)
				planted += 1
			end
		end
	end
	plant(95, 29, 84, 6, 26, 46)
	plant(150, 84, 190, 4, 24, 40)

	-- Trees placed by hand to frame the yard.
	for _, p in { { -52, 52, 38 }, { -40, 58, 44 }, { -58, 34, 34 }, { -22, 62, 40 }, { 2, 63, 36 }, { 24, 62, 45 }, { 40, 58, 38 }, { 60, 44, 40 }, { 62, 58, 46 }, { -10, -34, 40 }, { 12, -32, 34 }, { 30, -37, 44 }, { -34, -33, 42 } } do
		Props.pine(trees, cf(p[1], Land.heightAt(p[1], p[2]) - 0.5, p[2]), p[3], 6, rng)
	end

	-- Boulders and wild flowers along the edge of the yard.
	local add = Build.kit(trees, cf(0, 0, 0))
	for _ = 1, 26 do
		local side = if rng:NextNumber() < 0.5 then -1 else 1
		local x, z = rng:NextNumber(-200, 200), side * rng:NextNumber(26, 60)
		if clear(x, z) then
			local size = rng:NextNumber(1.6, 5)
			add("Boulder", v3(size * 1.4, size, size * 1.1), cf(x, Land.heightAt(x, z) + size * 0.15, z) * CFrame.Angles(rng:NextNumber(-0.5, 0.5), rng:NextNumber(0, 6), rng:NextNumber(-0.5, 0.5)), shade(rgb(118, 118, 112), rng:NextNumber(-0.15, 0.08)), Material.Rock)
		end
	end
	local petals = { rgb(190, 58, 44), rgb(226, 188, 70), rgb(226, 224, 214) }
	for _ = 1, 90 do
		local x, z = rng:NextNumber(-60, 60), rng:NextNumber(50, 62)
		if rng:NextNumber() < 0.4 then
			z = rng:NextNumber(-32, -22)
		end
		local y = Land.heightAt(x, z)
		add("Stem", v3(0.06, 0.9, 0.06), cf(x, y + 0.45, z), rgb(82, 108, 56), nil, { CanCollide = false })
		add("Petal", v3(0.26, 0.2, 0.26), cf(x, y + 0.95, z), petals[rng:NextInteger(1, 3)], Material.Fabric, { CanCollide = false })
	end
	trees.Parent = folder
end

local function atmosphere()
	Build.make("Atmosphere", { Density = 0.34, Offset = 0.18, Haze = 1.7, Glare = 0.25, Color = rgb(198, 206, 206), Decay = rgb(112, 124, 128) }, Lighting)
	Build.make("ColorCorrectionEffect", { Brightness = 0.01, Contrast = 0.12, Saturation = -0.08, TintColor = rgb(255, 250, 240) }, Lighting)
	Build.make("BloomEffect", { Intensity = 0.35, Size = 28, Threshold = 1.7 }, Lighting)
	Build.make("SunRaysEffect", { Intensity = 0.07, Spread = 0.7 }, Lighting)
	Build.make("Clouds", { Cover = 0.58, Density = 0.55, Color = rgb(238, 240, 242) }, Workspace.Terrain)
end

function WorldBuilder.build()
	local folder = Instance.new("Folder")
	folder.Name = "Checkpoint"

	Land.generate()
	road(folder)
	tunnel(folder, -1)
	tunnel(folder, 1)
	canopy(folder)
	local startPrompt, shopPrompt = cabin(folder)
	local gateArm = gate(folder)
	local spikeStrip = spikes(folder)
	local scaleLabel = scale(folder)
	local cell = holdingCell(folder)
	local evidence = evidenceTable(folder)
	yard(folder)
	lines(folder)
	forest(folder)
	atmosphere()
	folder.Parent = Workspace

	local vehicles = Instance.new("Folder")
	vehicles.Name = "Vehicles"
	vehicles.Parent = Workspace

	return {
		startPrompt = startPrompt,
		shopPrompt = shopPrompt,
		gate = gateArm,
		spikes = spikeStrip,
		cell = cell,
		evidence = evidence,
		vehicles = vehicles,
		setScale = function(weight)
			scaleLabel.Text = "SCALE\n" .. (if weight then weight .. " kg" else "---- kg")
		end,
	}
end

return WorldBuilder
