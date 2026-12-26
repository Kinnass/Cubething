-- Builds a vehicle from parts. Local axes: +X is forward, +Z is the driver's side.
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Build = require(script.Parent.Build)
local Npc = require(script.Parent.Npc)
local Props = require(script.Parent.Props)
local Catalog = require(ReplicatedStorage.Shared.Catalog)

local VehicleBuilder = {}

local v3, cf, rgb = Vector3.new, CFrame.new, Color3.fromRGB
local Material = Enum.Material
local Upright, Sideways = Build.Upright, Build.Sideways
local cylinder, shade = Build.cylinder, Props.shade

local GLASS = rgb(116, 138, 146)
local RUBBER = rgb(34, 33, 33)
local CHROME = rgb(172, 174, 174)
local BLACK = rgb(26, 26, 28)
local RUST = rgb(116, 68, 42)
local SEAT = rgb(74, 58, 46)
local WOOD = rgb(150, 116, 76)

---------------------------------------------------------------- shared details
local function wheel(add, x, z, radius, width)
	local at = cf(x, radius, z) * Sideways
	local side = math.sign(z)
	add("Tire", v3(width, radius * 2, radius * 2), at, RUBBER, Material.Rubber, cylinder())
	add("TireWall", v3(width + 0.06, radius * 1.66, radius * 1.66), at, shade(RUBBER, 0.07), Material.Rubber, cylinder())
	add("Rim", v3(width + 0.12, radius * 1.12, radius * 1.12), at, rgb(112, 104, 94), Material.CorrodedMetal, cylinder())
	add("Hub", v3(width + 0.34, radius * 0.42, radius * 0.42), at, rgb(70, 62, 56), Material.Metal, cylinder())
	for i = 0, 4 do
		local a = i * math.pi * 2 / 5
		add("Lug", v3(0.12, 0.16, 0.16), cf(x + math.cos(a) * radius * 0.38, radius + math.sin(a) * radius * 0.38, z + side * (width / 2 + 0.09)) * Sideways, CHROME, Material.Metal, cylinder())
	end
end

local function wheelWell(add, x, radius, width)
	add("WheelWell", v3(width, radius * 2.5, radius * 2.5), cf(x, radius + 0.08, 0) * Sideways, BLACK, Material.Metal, cylinder())
end

-- A long box whose top edges are rounded off.
local function slab(add, name, size, at, r, color, material)
	add(name, v3(size.X, size.Y - r, size.Z), cf(at - v3(0, r / 2, 0)), color, material)
	add("Top", v3(size.X, r, size.Z - r * 2), cf(at + v3(0, size.Y / 2 - r / 2, 0)), color, material)
	for _, side in { -1, 1 } do
		add("Edge", v3(size.X, r * 2, r * 2), cf(at + v3(0, size.Y / 2 - r, side * (size.Z / 2 - r))), color, material, cylinder())
	end
end

-- A panel leaning from (x0, y0) to (x1, y1), for windscreens and pillars.
local function lean(add, name, x0, y0, x1, y1, z, depth, thickness, color, material, extra)
	local dx, dy = x1 - x0, y1 - y0
	return add(
		name,
		v3(thickness, math.sqrt(dx * dx + dy * dy), depth),
		cf((x0 + x1) / 2, (y0 + y1) / 2, z) * CFrame.Angles(0, 0, math.atan2(-dx, dy)),
		color,
		material,
		extra
	)
end

local glass = { Transparency = 0.62, CastShadow = false, Reflectance = 0.12 }

local function roundLight(add, x, y, z, size, color)
	add("LightRing", v3(0.24, size + 0.24, size + 0.24), cf(x, y, z), CHROME, Material.Metal, cylinder())
	add("Headlight", v3(0.3, size, size), cf(x + 0.03, y, z), color, Material.Glass, cylinder({ Reflectance = 0.2 }))
	add("LightBulb", v3(0.32, size * 0.4, size * 0.4), cf(x + 0.04, y, z), rgb(255, 238, 200), Material.Neon, cylinder())
end

local function plates(add, plate, frontX, frontY, rearX, rearY)
	local white, ink = rgb(226, 222, 206), rgb(28, 28, 32)
	local front = add("FrontPlate", v3(0.08, 0.86, 3), cf(frontX, frontY, 0), white, Material.Metal)
	local rear = add("RearPlate", v3(0.08, 0.86, 3), cf(rearX, rearY, 0), white, Material.Metal)
	Build.sign(front, Enum.NormalId.Right, plate, ink, white, 60, Enum.Font.RobotoMono)
	Build.sign(rear, Enum.NormalId.Left, plate, ink, white, 60, Enum.Font.RobotoMono)
end

local function rearLights(add, x, y, z)
	for _, side in { -1, 1 } do
		add("Taillight", v3(0.16, 0.7, 0.55), cf(x, y, side * z), rgb(168, 34, 28), Material.Glass, { Reflectance = 0.15 })
		add("Indicator", v3(0.16, 0.34, 0.55), cf(x, y + 0.54, side * z), rgb(206, 116, 36), Material.Glass)
	end
end

local function mirrors(add, x, y, z)
	for _, side in { -1, 1 } do
		add("MirrorArm", v3(0.1, 0.1, 0.8), cf(x, y, side * (z + 0.35)), BLACK, Material.Metal)
		add("Mirror", v3(0.16, 1.1, 0.62), cf(x, y + 0.3, side * (z + 0.85)), BLACK, Material.Metal)
		add("MirrorGlass", v3(0.04, 0.94, 0.5), cf(x - 0.1, y + 0.3, side * (z + 0.85)), rgb(168, 186, 194), Material.Glass, { Reflectance = 0.4 })
	end
end

local function seats(add, x, y)
	for _, z in { -1.6, 1.6 } do
		add("SeatBase", v3(1.7, 0.6, 1.9), cf(x, y, z), SEAT, Material.Leather)
		add("SeatBack", v3(0.45, 2.1, 1.9), cf(x - 0.95, y + 1.2, z) * CFrame.Angles(0, 0, 0.12), SEAT, Material.Leather)
	end
end

local function dashboard(add, x, y, width)
	add("Dashboard", v3(0.9, 0.8, width), cf(x, y, 0), rgb(48, 44, 42), Material.Plastic)
	add("SteeringWheel", v3(0.1, 1.5, 1.5), cf(x - 0.85, y + 0.4, 1.6) * CFrame.Angles(0, 0, 0.45), BLACK, Material.Plastic, cylinder())
	add("SteeringHub", v3(0.14, 0.5, 0.5), cf(x - 0.87, y + 0.41, 1.6) * CFrame.Angles(0, 0, 0.45), CHROME, Material.Metal, cylinder())
end

local function rustPatches(add, patches)
	for _, p in patches do
		add("Rust", v3(p[4], p[5], 0.03), cf(p[1], p[2], p[3]), RUST, Material.CorrodedMetal, { CastShadow = false })
	end
end

---------------------------------------------------------------- the three vehicles
local layouts = {
	-- A boxy little off-roader.
	Sedan = function(add, spot, body, plate)
		local dark = shade(body, -0.3)
		wheelWell(add, 5.2, 1.4, 7.28)
		wheelWell(add, -5.2, 1.4, 7.28)
		add("Chassis", v3(16.4, 1.9, 7.2), cf(0, 2.35, 0), body, Material.Metal)
		slab(add, "Belt", v3(16.6, 0.95, 7.3), v3(0, 3.55, 0), 0.35, body, Material.Metal)
		add("Sill", v3(16, 0.4, 7.24), cf(0, 1.45, 0), dark, Material.CorrodedMetal)
		add("Trim", v3(16.64, 0.1, 7.36), cf(0, 3.12, 0), CHROME, Material.Metal)

		spot("Hood", v3(9.6, 3.8, 0), v3(4.7, 0.18, 6.1), cf(5.6, 4.06, 0), body, Material.Metal)
		spot("Trunk", v3(-9.6, 3.8, 0), v3(2.6, 0.18, 6.1), cf(-6.8, 4.06, 0), body, Material.Metal)
		spot("LeftDoor", v3(1.4, 3.6, -4.6), v3(3.6, 2.3, 0.12), cf(0.9, 2.75, -3.69), body, Material.Metal)
		spot("RightDoor", v3(1.4, 3.6, 4.6), v3(3.6, 2.3, 0.12), cf(0.9, 2.75, 3.69), body, Material.Metal)
		for _, side in { -1, 1 } do
			for _, x in { 2.75, -0.95, -4 } do
				add("DoorGap", v3(0.07, 2.5, 0.06), cf(x, 2.75, side * 3.67), BLACK)
			end
			add("Handle", v3(0.6, 0.14, 0.14), cf(-0.4, 3.35, side * 3.82), CHROME, Material.Metal)
			lean(add, "Pillar", 3.15, 3.95, 2.05, 6.85, side * 3.28, 0.3, 0.3, body, Material.Metal)
			add("Pillar", v3(0.34, 2.9, 0.26), cf(-1, 5.4, side * 3.3), body, Material.Metal)
			lean(add, "Pillar", -5.3, 3.95, -4.6, 6.85, side * 3.28, 0.3, 0.5, body, Material.Metal)
			add("Gutter", v3(6.9, 0.1, 0.16), cf(-1.3, 6.82, side * 3.46), dark, Material.Metal)
			add("SideGlass", v3(3.3, 2.7, 0.06), cf(-2.85, 5.4, side * 3.32), GLASS, Material.Glass, glass)
		end
		add("SideGlass", v3(3.2, 2.7, 0.06), cf(0.75, 5.4, -3.32), GLASS, Material.Glass, glass)
		lean(add, "Windshield", 3.1, 3.95, 2, 6.85, 0, 6.3, 0.06, GLASS, Material.Glass, glass)
		lean(add, "RearGlass", -5.25, 3.95, -4.55, 6.85, 0, 6.3, 0.06, GLASS, Material.Glass, glass)
		lean(add, "Wiper", 3.05, 4.15, 2.5, 5.6, 1.2, 0.08, 0.08, BLACK, Material.Metal)
		slab(add, "Roof", v3(7, 0.42, 6.9), v3(-1.3, 7, 0), 0.2, body, Material.Metal)
		for _, z in { -2.6, 2.6 } do
			add("RackRail", v3(5.6, 0.14, 0.14), cf(-1.4, 7.5, z), BLACK, Material.Metal)
		end
		for _, x in { -3.6, -1.4, 0.8 } do
			add("RackBar", v3(0.14, 0.12, 5.4), cf(x, 7.42, 0), BLACK, Material.Metal)
		end
		add("Suitcase", v3(2.6, 0.9, 1.8), cf(-2.2, 7.98, 0.8), rgb(112, 74, 48), Material.Leather)
		add("SuitcaseStrap", v3(0.2, 0.94, 1.84), cf(-2.8, 7.98, 0.8), rgb(66, 44, 32), Material.Leather)

		add("Interior", v3(8.2, 0.3, 6.6), cf(-1, 3.95, 0), BLACK, Material.Fabric)
		seats(add, 0.7, 4.2)
		spot("BackSeat", v3(-4.6, 4.6, 4.6), v3(1.7, 0.7, 5.8), cf(-3, 4.3, 0), SEAT, Material.Leather)
		dashboard(add, 2.6, 4.3, 6.3)

		add("Grille", v3(0.12, 1.1, 4), cf(8.32, 2.95, 0), BLACK, Material.Metal)
		for i = -3, 3 do
			add("GrilleBar", v3(0.14, 1, 0.12), cf(8.36, 2.95, i * 0.55), CHROME, Material.Metal)
		end
		for _, side in { -1, 1 } do
			roundLight(add, 8.32, 3, side * 2.75, 1, rgb(226, 226, 210))
			add("Indicator", v3(0.14, 0.32, 0.8), cf(8.32, 2.18, side * 2.75), rgb(206, 116, 36), Material.Glass)
			add("BumperEnd", v3(0.7, 0.56, 0.5), cf(8.5, 1.6, side * 3.6), BLACK, Material.Rubber)
		end
		add("Bumper", v3(0.5, 0.56, 7.4), cf(8.65, 1.6, 0), CHROME, Material.Metal)
		add("Bumper", v3(0.5, 0.56, 7.4), cf(-8.65, 1.6, 0), CHROME, Material.Metal)
		add("Exhaust", v3(1, 0.26, 0.26), cf(-8.7, 1.1, -2.2), rgb(80, 74, 70), Material.CorrodedMetal, cylinder())
		rearLights(add, -8.34, 2.7, 3.05)
		mirrors(add, 2.75, 4.3, 3.4)
		rustPatches(add, { { 3.2, 1.72, 3.63, 1, 0.5 }, { -2.6, 1.75, -3.63, 1.4, 0.6 }, { -7.5, 1.9, 3.63, 1, 0.8 }, { 7.6, 1.8, -3.63, 0.8, 0.6 } })
		plates(add, plate, 8.96, 1.75, -8.96, 1.75)
		for _, x in { 5.2, -5.2 } do
			for _, side in { -1, 1 } do
				wheel(add, x, side * 3.2, 1.4, 0.95)
			end
		end
		return cf(0.7, 3.3, 1.6)
	end,

	-- A tall bread van with a flat face.
	Van = function(add, spot, body, plate)
		local dark = shade(body, -0.3)
		wheelWell(add, 5.6, 1.45, 7.48)
		wheelWell(add, -5.6, 1.45, 7.48)
		add("Chassis", v3(17.6, 2.3, 7.4), cf(0, 2.5, 0), body, Material.Metal)
		add("Sill", v3(17.2, 0.4, 7.44), cf(0, 1.4, 0), dark, Material.CorrodedMetal)
		add("Stripe", v3(17.66, 0.34, 7.46), cf(0, 3.62, 0), rgb(216, 206, 184), Material.Metal)
		slab(add, "CargoBox", v3(11.2, 5, 7.4), v3(-3.2, 6.1, 0), 0.7, body, Material.Metal)

		-- Cab
		slab(add, "Nose", v3(1, 1.6, 7.3), v3(8.3, 4.45, 0), 0.3, body, Material.Metal)
		for _, side in { -1, 1 } do
			add("CabDoor", v3(5.4, 1.5, 0.16), cf(5.2, 4.45, side * 3.6), body, Material.Metal)
			lean(add, "Pillar", 8.6, 5.2, 7.7, 8.2, side * 3.4, 0.34, 0.34, body, Material.Metal)
			add("Pillar", v3(0.4, 3.1, 0.34), cf(2.7, 6.7, side * 3.45), body, Material.Metal)
			add("Handle", v3(0.6, 0.14, 0.14), cf(3.4, 4.8, side * 3.76), CHROME, Material.Metal)
			for _, x in { 2.6, 7.9 } do
				add("DoorGap", v3(0.07, 3.6, 0.06), cf(x, 3.4, side * 3.7), BLACK)
			end
		end
		add("SideGlass", v3(4.7, 2.7, 0.06), cf(5.3, 6.7, -3.45), GLASS, Material.Glass, glass)
		lean(add, "Windshield", 8.6, 5.2, 7.7, 8.2, 0, 6.6, 0.06, GLASS, Material.Glass, glass)
		add("WindshieldBar", v3(0.16, 3.05, 0.16), cf(8.16, 6.7, 0) * CFrame.Angles(0, 0, 0.29), body, Material.Metal)
		slab(add, "CabRoof", v3(5.9, 0.6, 7.3), v3(5.1, 8.4, 0), 0.28, body, Material.Metal)
		add("Interior", v3(5.6, 0.3, 7), cf(5.2, 3.75, 0), BLACK, Material.Fabric)
		seats(add, 4.7, 4.2)
		dashboard(add, 7.5, 4.9, 6.8)

		-- Hiding places
		spot("Hood", v3(10.4, 3.8, 0), v3(0.12, 1.7, 3.6), cf(8.86, 2.75, 0), body, Material.Metal)
		spot("LeftPanel", v3(-6.4, 4.4, -4.8), v3(5.6, 3, 0.12), cf(-5, 5.7, -3.75), body, Material.Metal)
		spot("RightPanel", v3(-4.6, 4.4, 4.8), v3(5.6, 3, 0.12), cf(-4.6, 5.7, 3.75), body, Material.Metal)
		spot("RearDoors", v3(-10.4, 4.4, 0), v3(0.12, 4.4, 6.2), cf(-8.86, 5.8, 0), body, Material.Metal)
		spot("RoofRack", v3(1, 4.8, -4.8), v3(4.6, 1.4, 4.2), cf(-4, 9.75, 0), WOOD, Material.WoodPlanks)
		Props.crateFrame(add, cf(-4, 9.75, 0), v3(4.6, 1.4, 4.2), shade(WOOD, -0.25))
		add("RearSeam", v3(0.05, 4.4, 0.08), cf(-8.94, 5.8, 0), BLACK)
		for _, side in { -1, 1 } do
			add("RearHandle", v3(0.14, 0.9, 0.14), cf(-9, 5.2, side * 0.35), CHROME, Material.Metal)
			for _, y in { 4.2, 7.2 } do
				add("Hinge", v3(0.12, 0.4, 0.3), cf(-8.95, y, side * 3.2), dark, Material.Metal)
			end
			add("RackRail", v3(9.4, 0.14, 0.14), cf(-3.6, 9.05, side * 2.8), BLACK, Material.Metal)
			add("DoorRail", v3(6.4, 0.1, 0.12), cf(-4.8, 7.35, side * 3.78), dark, Material.Metal)
		end
		for _, x in { -7.6, -3.6, 0.4 } do
			add("RackBar", v3(0.14, 0.14, 5.6), cf(x, 8.95, 0), BLACK, Material.Metal)
		end
		-- The ladder up to the roof box.
		for _, x in { 0.6, 1.6 } do
			add("LadderRail", v3(0.12, 5.4, 0.12), cf(x, 6.2, -3.95), BLACK, Material.Metal)
		end
		for i = 0, 4 do
			add("LadderRung", v3(1, 0.1, 0.1), cf(1.1, 4 + i * 1.05, -3.95), BLACK, Material.Metal)
		end

		for _, side in { -1, 1 } do
			roundLight(add, 8.82, 2.9, side * 2.75, 1.1, rgb(226, 226, 210))
			add("Indicator", v3(0.14, 0.4, 0.5), cf(8.84, 4, side * 2.95), rgb(206, 116, 36), Material.Glass)
		end
		add("Bumper", v3(0.6, 0.66, 7.8), cf(9.1, 1.45, 0), rgb(200, 196, 186), Material.CorrodedMetal)
		add("Bumper", v3(0.6, 0.66, 7.8), cf(-9.1, 1.45, 0), rgb(200, 196, 186), Material.CorrodedMetal)
		rearLights(add, -8.84, 2.3, 3.2)
		mirrors(add, 7.9, 5.2, 3.5)
		rustPatches(add, { { 1.6, 1.8, 3.72, 1.5, 0.6 }, { -8, 1.9, 3.72, 1.1, 0.9 }, { -2.8, 1.8, -3.72, 1.8, 0.7 }, { 8, 1.9, -3.72, 0.8, 0.8 } })
		plates(add, plate, 9.44, 1.5, -9.44, 1.5)
		for _, x in { 5.6, -5.6 } do
			for _, side in { -1, 1 } do
				wheel(add, x, side * 3.25, 1.45, 1)
			end
		end
		return cf(4.7, 4.55, 1.6)
	end,

	-- An old cargo truck with a slatted wooden bed.
	Truck = function(add, spot, body, plate)
		local dark = shade(body, -0.3)
		local pale = rgb(196, 190, 178)
		add("Frame", v3(20.6, 0.6, 2.8), cf(-0.2, 2.5, 0), rgb(48, 44, 42), Material.CorrodedMetal)

		-- Hood and fenders
		slab(add, "Bonnet", v3(5.6, 2.5, 4.8), v3(7.6, 4.1, 0), 0.7, body, Material.Metal)
		spot("Hood", v3(12, 3.8, 0), v3(4.6, 0.16, 3.2), cf(7.5, 5.4, 0), body, Material.Metal)
		for _, side in { -1, 1 } do
			slab(add, "Fender", v3(5.2, 0.9, 1.7), v3(7.4, 4.05, side * 3.1), 0.4, body, Material.Metal)
			add("FenderFront", v3(0.9, 1.4, 1.7), cf(9.75, 3.2, side * 3.1), pale, Material.Metal)
			add("FenderRear", v3(5.2, 1.3, 1.4), cf(7.4, 3.4, side * 1.9), BLACK, Material.Metal)
			roundLight(add, 10.2, 3.5, side * 3.1, 1.05, rgb(226, 226, 210))
			add("Indicator", v3(0.3, 0.42, 0.42), cf(8.4, 4.62, side * 3.7), rgb(206, 116, 36), Material.Glass, cylinder())
		end
		add("Radiator", v3(0.3, 2.3, 3.8), cf(10.4, 3.95, 0), BLACK, Material.Metal)
		for i = -4, 4 do
			add("GrilleBar", v3(0.2, 2.2, 0.16), cf(10.52, 3.95, i * 0.42), pale, Material.Metal)
		end
		add("Bumper", v3(0.6, 0.85, 8), cf(11, 2.4, 0), pale, Material.CorrodedMetal)

		-- Cab
		add("Chassis", v3(4.8, 2.4, 7.2), cf(2.5, 4.1, 0), body, Material.Metal)
		spot("LeftDoor", v3(3.4, 4, -4.8), v3(3.5, 2.3, 0.12), cf(2.6, 4.1, -3.67), body, Material.Metal)
		spot("RightDoor", v3(3.4, 4, 4.8), v3(3.5, 2.3, 0.12), cf(2.6, 4.1, 3.67), body, Material.Metal)
		for _, side in { -1, 1 } do
			lean(add, "Pillar", 4.8, 5.25, 4, 8.2, side * 3.35, 0.3, 0.3, body, Material.Metal)
			add("Pillar", v3(0.5, 3, 0.4), cf(0.45, 6.75, side * 3.35), body, Material.Metal)
			add("Handle", v3(0.6, 0.14, 0.14), cf(1.4, 4.85, side * 3.84), CHROME, Material.Metal)
			for _, x in { 0.75, 4.4 } do
				add("DoorGap", v3(0.07, 2.5, 0.06), cf(x, 4.1, side * 3.66), BLACK)
			end
			add("RunningBoard", v3(4.4, 0.18, 1.2), cf(2.6, 2.6, side * 3.5), rgb(84, 82, 80), Material.DiamondPlate)
		end
		add("CabBack", v3(0.2, 1, 6.8), cf(0.35, 5.7, 0), body, Material.Metal)
		add("RearGlass", v3(0.06, 2, 6.2), cf(0.35, 7.2, 0), GLASS, Material.Glass, glass)
		add("SideGlass", v3(3.3, 2.7, 0.06), cf(2.4, 6.7, -3.38), GLASS, Material.Glass, glass)
		lean(add, "Windshield", 4.8, 5.25, 4, 8.2, 0, 6.5, 0.06, GLASS, Material.Glass, glass)
		add("WindshieldBar", v3(0.16, 3, 0.16), cf(4.42, 6.72, 0) * CFrame.Angles(0, 0, 0.26), body, Material.Metal)
		slab(add, "CabRoof", v3(4.6, 0.6, 7.2), v3(2.1, 8.45, 0), 0.28, body, Material.Metal)
		add("Interior", v3(4.4, 0.3, 6.8), cf(2.5, 4.9, 0), BLACK, Material.Fabric)
		seats(add, 1.9, 5.05)
		dashboard(add, 4.1, 5.5, 6.6)
		add("FuelTank", v3(2.8, 1.5, 1.5), cf(-1.7, 2.6, 3.1), rgb(110, 106, 100), Material.Metal, cylinder())
		add("FuelTank", v3(2.8, 1.5, 1.5), cf(-1.7, 2.6, -3.1), rgb(110, 106, 100), Material.Metal, cylinder())

		-- Slatted bed
		add("BedFloor", v3(11.2, 0.36, 7.6), cf(-5.5, 4.02, 0), WOOD, Material.WoodPlanks)
		add("BedBeam", v3(11.2, 0.4, 0.5), cf(-5.5, 3.65, 1.6), BLACK, Material.CorrodedMetal)
		add("BedBeam", v3(11.2, 0.4, 0.5), cf(-5.5, 3.65, -1.6), BLACK, Material.CorrodedMetal)
		for row = 0, 3 do
			local y = 4.65 + row * 0.82
			local tone = shade(WOOD, (row % 2) * 0.1 - 0.06)
			for _, side in { -1, 1 } do
				add("BedSlat", v3(11.2, 0.52, 0.16), cf(-5.5, y, side * 3.72), tone, Material.Wood)
			end
			add("BedSlat", v3(0.16, 0.52, 7.4), cf(-11.02, y, 0), tone, Material.Wood)
			add("BedSlat", v3(0.16, 0.52, 7.4), cf(0.02, y, 0), tone, Material.Wood)
		end
		for _, side in { -1, 1 } do
			for _, x in { -0.4, -3.8, -7.2, -10.7 } do
				add("BedPost", v3(0.3, 3.7, 0.16), cf(x, 5.6, side * 3.86), RUST, Material.CorrodedMetal)
			end
		end

		local crate = v3(2.7, 2.7, 2.7)
		local green, red = rgb(84, 104, 74), rgb(140, 60, 46)
		for _, entry in { { "CrateA", -1.9, -1.9, green, -4.8 }, { "CrateB", -5.3, 1.9, red, 4.8 }, { "CrateC", -8.9, -1.8, green, -4.8 } } do
			local at = cf(entry[2], 5.6, entry[3])
			spot(entry[1], v3(entry[2] - 0.2, 4.4, entry[5]), crate, at, entry[4], Material.WoodPlanks)
			Props.crateFrame(add, at, crate, shade(entry[4], -0.3))
		end
		add("Drum", v3(3, 2, 2), cf(-2, 5.75, 2) * Upright, rgb(64, 98, 70), Material.Metal, cylinder())
		add("Drum", v3(3, 2, 2), cf(-5.4, 5.75, -2) * Upright, rgb(122, 58, 46), Material.Metal, cylinder())
		for _, x in { -8.2, -9.7 } do
			add("Sack", v3(1.3, 1.9, 1.2), cf(x, 5.1, 2) * CFrame.Angles(0, 0.2, 0.08), rgb(178, 156, 116), Material.Fabric)
		end

		rearLights(add, -11.12, 3.4, 3.2)
		mirrors(add, 4.7, 6.2, 3.6)
		for _, side in { -1, 1 } do
			add("Mudflap", v3(0.1, 1.5, 1.7), cf(-8.6, 2.6, side * 3), BLACK, Material.Rubber)
		end
		rustPatches(add, { { 1.4, 3.2, 3.62, 1.2, 0.5 }, { 3.9, 3.1, -3.62, 1, 0.4 }, { 8.7, 3.8, 3.97, 1.3, 0.35 }, { 6, 3.8, -3.97, 1, 0.3 } })
		plates(add, plate, 11.36, 2.45, -11.2, 2.4)
		for _, side in { -1, 1 } do
			wheel(add, 7.3, side * 3.05, 1.85, 1.2)
			wheel(add, -6.3, side * 2.9, 1.85, 1.7)
		end
		return cf(1.9, 4.6, 1.6)
	end,
}

---------------------------------------------------------------- putting it together
local function speechBubble(part)
	local bubble = Build.make("BillboardGui", {
		Name = "Speech",
		Size = UDim2.fromOffset(280, 64),
		StudsOffsetWorldSpace = v3(0, 2.4, 0.6),
		MaxDistance = 70,
		AlwaysOnTop = true,
		Enabled = false,
	}, part)
	local label = Build.make("TextLabel", {
		Name = "Label",
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = rgb(238, 230, 210),
		TextColor3 = rgb(40, 34, 28),
		Font = Enum.Font.SpecialElite,
		TextSize = 18,
		TextWrapped = true,
		Text = "",
	}, bubble)
	Build.make("UICorner", { CornerRadius = UDim.new(0, 10) }, label)
	return bubble
end

-- Returns { model, spots = { [id] = { part, handle, scan, pry } }, papers, speech }
function VehicleBuilder.build(traveler, cframe, parent)
	local vehicle = traveler.vehicle
	local spec = Catalog.vehicle(vehicle.model)
	local body = Catalog.colorNamed(vehicle.color)

	local model = Instance.new("Model")
	model.Name = "Vehicle"

	local function add(name, size, offset, color, material, extra)
		local part = Build.part(model, name, size, offset, color, material, extra)
		part.CanCollide = false
		return part
	end

	local root = add("Root", v3(1, 1, 1), cf(0, 0, 0), body, nil, { Transparency = 1, CanQuery = false, CanTouch = false, CastShadow = false })
	model.PrimaryPart = root

	local car = { model = model, spots = {} }
	-- `reach` is where a player stands to use the spot, just outside the car.
	local function spot(id, reach, size, offset, color, material)
		local part = add(id, size, offset, shade(color, 0.05), material)
		local handle = Build.make("Attachment", { Name = "Reach", CFrame = offset:ToObjectSpace(cf(reach)) }, part)
		car.spots[id] = { part = part, handle = handle }
	end

	-- Hips sit low enough that the head, and a hat, clear the roof.
	local seat = layouts[vehicle.model](add, spot, body, vehicle.plate)
	-- People face -Z, so turn the driver to face forward.
	local hand = Npc.build(add, seat * CFrame.Angles(0, -math.pi / 2, 0), traveler.look, nil, "Drive")
	car.passport = add("Passport", v3(0.55, 0.06, 0.75), hand * cf(0, 0.12, -0.2), rgb(112, 44, 48), Material.Leather)
	car.speech = speechBubble(model.Head)

	for _, entry in spec.spots do
		local slot = car.spots[entry.id]
		slot.label = entry.label
		slot.scan = Build.prompt(slot.handle, "Scan", entry.label, "UV scan", Enum.KeyCode.E, 0.8, 7)
		slot.pry = Build.prompt(slot.handle, "Pry", entry.label, "Pry open", Enum.KeyCode.F, 2, 7)
		slot.pry.UIOffset = Vector2.new(0, 76)
		slot.scan.Enabled = false
		slot.pry.Enabled = false
	end

	-- Sits at the driver's outstretched hand.
	local window = add("Window", v3(0.5, 0.5, 0.5), cf(hand.Position), body, nil, { Transparency = 1, CanQuery = false, CastShadow = false })
	car.papers = Build.prompt(window, "Papers", "Driver", "Take the papers", Enum.KeyCode.E, 0, 9)
	car.papers.Enabled = false

	-- Clients wait for this many parts before animating, in case some arrive late.
	local parts = 0
	for _, child in model:GetChildren() do
		if child:IsA("BasePart") then
			parts += 1
		end
	end
	model:SetAttribute("PartCount", parts)

	model:PivotTo(cframe)
	model.Parent = parent

	-- Things pulled out of the car stay behind when it drives off.
	car.loose = Build.make("Folder", { Name = "Loose" }, parent)
	return car
end

function VehicleBuilder.destroy(car)
	car.model:Destroy()
	car.loose:Destroy()
end

-- A parked vehicle for scenery: no driver and nothing to interact with.
function VehicleBuilder.parked(kind, colorName, plate, cframe, parent)
	local model = Instance.new("Model")
	model.Name = "Parked" .. kind
	local add = Build.kit(model, cframe)
	layouts[kind](add, function(id, _, size, offset, color, material)
		add(id, size, offset, color, material)
	end, Catalog.colorNamed(colorName), plate)
	model.Parent = parent
	return add
end

-- Papers come first; the hiding places unlock once they have been checked.
function VehicleBuilder.setPrompts(car, papers, enabled)
	car.papers.Enabled = papers
	for _, slot in car.spots do
		if not slot.opened then
			slot.scan.Enabled = enabled
			slot.pry.Enabled = enabled
		end
	end
end

function VehicleBuilder.takePassport(car)
	car.passport.Transparency = 1
end

function VehicleBuilder.setSolid(car, solid)
	for _, part in car.model:GetChildren() do
		-- Small details never collide, so players don't snag on door handles.
		if part:IsA("BasePart") and part.Transparency < 1 and part.Size.Magnitude > 2.5 then
			part.CanCollide = solid
		end
	end
end

function VehicleBuilder.say(car, text)
	car.speech.Label.Text = text
	car.speech.Enabled = true
	task.delay(5, function()
		if car.speech.Parent and car.speech.Label.Text == text then
			car.speech.Enabled = false
		end
	end)
end

function VehicleBuilder.fadeOut(car, seconds)
	for step = 1, 10 do
		task.wait(seconds / 10)
		for _, part in car.model:GetChildren() do
			if part:IsA("BasePart") then
				part.Transparency = math.max(part.Transparency, step / 10)
			end
		end
	end
end

local function tag(slot, text, color)
	local old = slot.part:FindFirstChild("Tag")
	if old then
		old:Destroy()
	end
	local gui = Build.make("BillboardGui", {
		Name = "Tag",
		Size = UDim2.fromOffset(170, 30),
		StudsOffsetWorldSpace = v3(0, 1.8, 0),
		MaxDistance = 45,
		AlwaysOnTop = true,
	}, slot.part)
	local label = Build.make("TextLabel", {
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = color,
		BackgroundTransparency = 0.1,
		TextColor3 = rgb(244, 238, 222),
		Font = Enum.Font.Oswald,
		TextSize = 18,
		Text = text,
	}, gui)
	Build.make("UICorner", { CornerRadius = UDim.new(0, 5) }, label)
end

function VehicleBuilder.showScan(slot, residue)
	if residue then
		tag(slot, "UV RESIDUE", rgb(112, 58, 176))
		local glow = slot.part:FindFirstChild("Glow")
			or Build.make("Highlight", {
				Name = "Glow",
				FillColor = rgb(150, 70, 255),
				OutlineColor = rgb(200, 150, 255),
				FillTransparency = 0.55,
				DepthMode = Enum.HighlightDepthMode.Occluded,
			}, slot.part)
		glow.Enabled = true
	else
		tag(slot, "LOOKS CLEAN", rgb(70, 74, 72))
	end
end

function VehicleBuilder.openSpot(car, slot, item)
	slot.opened = true
	slot.scan:Destroy()
	slot.pry:Destroy()
	local glow = slot.part:FindFirstChild("Glow")
	if glow then
		glow:Destroy()
	end

	-- Knock the panel loose so it is obvious which spots are done.
	local reach = (slot.part.CFrame * slot.handle.CFrame).Position
	slot.part.CFrame = slot.part.CFrame * cf(0, 0.1, 0) * CFrame.Angles(math.rad(5), math.rad(3), math.rad(5))
	slot.part.CanCollide = false

	if item then
		tag(slot, string.upper(item.name), rgb(158, 48, 38))
		-- Set down on a box right next to the player, where it can't be missed.
		local box = v3(1.7, 1.5, 1.7)
		local floor = cf(reach.X, 0.24, reach.Z)
		Props.crate(car.loose, floor, box, WOOD)
		Props.goods(car.loose, floor * cf(0, box.Y, 0), item.name)
		for _, part in car.loose:GetChildren() do
			part.CanCollide = false
		end
	else
		tag(slot, "EMPTY", rgb(70, 74, 72))
	end
end

return VehicleBuilder
