-- Scenery. Every prop takes a parent and a CFrame at ground level.
local Build = require(script.Parent.Build)

local Props = {}

local v3, cf, rgb = Vector3.new, CFrame.new, Color3.fromRGB
local Material = Enum.Material
local Upright, Sideways = Build.Upright, Build.Sideways
local cylinder = Build.cylinder

local RUST = rgb(122, 74, 48)
local STEEL = rgb(98, 100, 102)
local WOOD = rgb(134, 104, 72)
local DARK_WOOD = rgb(92, 68, 48)
local BLACK = rgb(30, 30, 32)
local GLOW = rgb(255, 214, 150)

local function shade(color, amount)
	return if amount < 0 then color:Lerp(Color3.new(0, 0, 0), -amount) else color:Lerp(Color3.new(1, 1, 1), amount)
end
Props.shade = shade

function Props.barrel(parent, at, color, band)
	local add = Build.kit(parent, at)
	add("Barrel", v3(3.5, 2.3, 2.3), cf(0, 1.75, 0) * Upright, color, Material.Metal, cylinder())
	for _, y in { 0.12, 1.18, 2.32, 3.42 } do
		add("Hoop", v3(0.14, 2.44, 2.44), cf(0, y, 0) * Upright, shade(color, -0.25), Material.CorrodedMetal, cylinder())
	end
	if band then
		add("Band", v3(0.8, 2.33, 2.33), cf(0, 1.75, 0) * Upright, band, Material.Metal, cylinder())
	end
	add("Lid", v3(0.06, 2.1, 2.1), cf(0, 3.48, 0) * Upright, shade(color, -0.35), Material.CorrodedMetal, cylinder())
	add("Bung", v3(0.12, 0.34, 0.34), cf(0.6, 3.54, 0.3) * Upright, STEEL, Material.Metal, cylinder())
end

-- A plank box with a proper frame. `add` and `at` let vehicles reuse it.
function Props.crateFrame(add, at, size, color)
	local x, y, z = size.X / 2, size.Y / 2, size.Z / 2
	local w = 0.28
	for _, sx in { -1, 1 } do
		for _, sz in { -1, 1 } do
			add("CrateEdge", v3(w, size.Y + 0.12, w), at * cf(sx * x, 0, sz * z), color, Material.Wood)
		end
	end
	for _, sy in { -1, 1 } do
		for _, s in { -1, 1 } do
			add("CrateEdge", v3(size.X, w, w), at * cf(0, sy * (y - 0.08), s * z), color, Material.Wood)
			add("CrateEdge", v3(w, w, size.Z), at * cf(s * x, sy * (y - 0.08), 0), color, Material.Wood)
		end
	end
end

function Props.crate(parent, at, size, color, label)
	local add = Build.kit(parent, at)
	local core = add("Crate", size, cf(0, size.Y / 2, 0), color, Material.WoodPlanks)
	Props.crateFrame(add, cf(0, size.Y / 2, 0), size, shade(color, -0.22))
	if label then
		for _, face in { Enum.NormalId.Front, Enum.NormalId.Back } do
			Build.sign(core, face, label, shade(color, -0.65), nil, 30, Enum.Font.SpecialElite)
		end
	end
end

function Props.pallet(parent, at)
	local add = Build.kit(parent, at)
	for _, z in { -1.8, 0, 1.8 } do
		add("Runner", v3(4.4, 0.36, 0.4), cf(0, 0.2, z), DARK_WOOD, Material.Wood)
	end
	for i = -2, 2 do
		add("Slat", v3(0.68, 0.14, 4.2), cf(i * 0.92, 0.45, 0), WOOD, Material.Wood)
	end
end

function Props.hay(parent, at)
	local add = Build.kit(parent, at)
	add("Hay", v3(3.4, 1.7, 1.9), cf(0, 0.85, 0), rgb(188, 156, 88), Material.Grass)
	for _, x in { -0.9, 0.9 } do
		add("Twine", v3(0.08, 1.74, 1.94), cf(x, 0.85, 0), rgb(120, 92, 52), Material.Fabric)
	end
end

function Props.sack(parent, at, color)
	local add = Build.kit(parent, at)
	add("Sack", v3(1.5, 1.7, 1.1), cf(0, 0.85, 0), color, Material.Fabric)
	add("SackBelly", v3(1.1, 1.66, 1.66), cf(0, 0.72, 0), color, Material.Fabric, cylinder())
	add("SackNeck", v3(0.9, 0.4, 0.5), cf(0, 1.85, 0), shade(color, -0.12), Material.Fabric)
end

function Props.cone(parent, at)
	local add = Build.kit(parent, at)
	add("ConeBase", v3(1.5, 0.14, 1.5), cf(0, 0.1, 0), BLACK, Material.Rubber)
	for i = 0, 5 do
		local width = 1.05 - i * 0.16
		add("Cone", v3(0.36, width, width), cf(0, 0.34 + i * 0.34, 0) * Upright, if i == 2 or i == 4 then rgb(232, 230, 222) else rgb(214, 88, 38), Material.Plastic, cylinder())
	end
end

function Props.barrier(parent, at)
	local add = Build.kit(parent, at)
	local concrete = rgb(150, 148, 142)
	add("BarrierBase", v3(9, 0.9, 2.4), cf(0, 0.45, 0), concrete, Material.Concrete)
	add("BarrierTop", v3(9, 2.5, 0.9), cf(0, 2.1, 0), concrete, Material.Concrete)
	add("BarrierSlope", v3(9, 1.1, 0.75), cf(0, 1.45, 0.82) * CFrame.Angles(0, math.pi, 0), concrete, Material.Concrete, { Class = "WedgePart" })
	add("BarrierSlope", v3(9, 1.1, 0.75), cf(0, 1.45, -0.82), concrete, Material.Concrete, { Class = "WedgePart" })
	for i = 0, 5 do
		add("Hazard", v3(0.75, 0.62, 0.94), cf(-3.75 + i * 1.5, 2.96, 0), if i % 2 == 0 then rgb(206, 164, 44) else BLACK, Material.Metal)
	end
end

function Props.bench(parent, at)
	local add = Build.kit(parent, at)
	local green = rgb(74, 104, 62)
	for i = 0, 3 do
		add("Seat", v3(7, 0.16, 0.42), cf(0, 1.75, -0.75 + i * 0.5), green, Material.Wood)
	end
	for i = 0, 2 do
		add("Back", v3(7, 0.4, 0.14), cf(0, 2.35 + i * 0.52, 1.05 + i * 0.1) * CFrame.Angles(0.16, 0, 0), green, Material.Wood)
	end
	for _, x in { -2.9, 2.9 } do
		add("BenchLeg", v3(0.18, 1.7, 0.2), cf(x, 0.85, -0.7), BLACK, Material.Metal)
		add("BenchLeg", v3(0.18, 3.6, 0.2), cf(x, 1.8, 1.02) * CFrame.Angles(0.08, 0, 0), BLACK, Material.Metal)
		add("BenchLeg", v3(0.18, 0.18, 1.9), cf(x, 1.6, 0.1), BLACK, Material.Metal)
	end
end

function Props.jerrycan(parent, at, color)
	local add = Build.kit(parent, at)
	add("Can", v3(1.5, 1.8, 0.62), cf(0, 0.9, 0), color, Material.Metal)
	add("CanX", v3(1.5, 0.1, 0.68), cf(0, 0.9, 0) * CFrame.Angles(0, 0, 0.75), shade(color, -0.2), Material.Metal)
	add("CanX", v3(1.5, 0.1, 0.68), cf(0, 0.9, 0) * CFrame.Angles(0, 0, -0.75), shade(color, -0.2), Material.Metal)
	add("CanHandle", v3(0.9, 0.12, 0.2), cf(-0.1, 2.05, 0), shade(color, -0.1), Material.Metal)
	add("CanSpout", v3(0.4, 0.3, 0.3), cf(0.58, 1.96, 0) * CFrame.Angles(0, 0, 0.7), shade(color, -0.3), Material.Metal, cylinder())
end

function Props.tire(parent, at)
	local add = Build.kit(parent, at)
	add("OldTire", v3(0.9, 2.6, 2.6), cf(0, 0.45, 0) * Upright, rgb(34, 34, 35), Material.Rubber, cylinder())
	add("OldTireHole", v3(0.92, 1.3, 1.3), cf(0, 0.45, 0) * Upright, rgb(16, 16, 17), Material.Rubber, cylinder())
end

-- Tapering tiers of drooping branches around a straight trunk.
function Props.pine(parent, at, height, tiers, rng)
	local lean = CFrame.Angles(rng:NextNumber(-0.025, 0.025), rng:NextNumber(0, 6.28), rng:NextNumber(-0.025, 0.025))
	local add = Build.kit(parent, at * lean)
	local trunk = 0.5 + height * 0.022
	add("Trunk", v3(height * 0.92, trunk, trunk), cf(0, height * 0.46, 0) * Upright, rgb(84, 64, 50), Material.Wood, cylinder())

	local base = Color3.fromRGB(44, 62, 40):Lerp(Color3.fromRGB(66, 82, 50), rng:NextNumber())
	local soft = { CanCollide = false, CanQuery = false, CanTouch = false, CastShadow = true, Class = "CornerWedgePart" }
	for tier = 0, tiers - 1 do
		local up = tier / math.max(1, tiers - 1)
		local width = height * (0.42 - 0.31 * up) * rng:NextNumber(0.9, 1.1)
		local tall = height * (0.3 - 0.06 * up)
		local middle = height * (0.2 + 0.62 * up) + tall / 2
		local spin = CFrame.Angles(0, tier * 0.8 + rng:NextNumber(0, 0.5), 0)
		local color = shade(base, up * 0.1 - 0.06)
		-- Four corner wedges make a pyramid. Their tall corner is at (+X, -Z).
		for quarter = 0, 3 do
			add(
				"Pine",
				v3(width / 2, tall, width / 2),
				cf(0, middle, 0) * spin * CFrame.Angles(0, quarter * math.pi / 2, 0) * cf(-width / 4, 0, width / 4),
				color,
				Material.LeafyGrass,
				soft
			)
		end
	end
end

function Props.lamp(parent, at)
	local add = Build.kit(parent, at)
	add("Cord", v3(0.08, 1.2, 0.08), cf(0, -0.6, 0), BLACK)
	add("Shade", v3(0.34, 1.5, 1.5), cf(0, -1.3, 0) * Upright, rgb(66, 84, 74), Material.Metal, cylinder())
	local bulb = add("Bulb", v3(0.16, 0.8, 0.8), cf(0, -1.52, 0) * Upright, GLOW, Material.Neon, cylinder())
	Build.make("SpotLight", { Face = Enum.NormalId.Left, Range = 26, Angle = 125, Brightness = 2.2, Color = GLOW, Shadows = false }, bulb)
	return bulb
end

-- A cable that sags between two points.
function Props.wire(parent, from, to, sag)
	local add = Build.kit(parent, cf(0, 0, 0))
	local steps = 8
	local previous = from
	for i = 1, steps do
		local t = i / steps
		local point = from:Lerp(to, t) - v3(0, sag * 4 * t * (1 - t), 0)
		local bar = Build.bar(add, "Wire", previous, point, 0.1, BLACK)
		bar.CanCollide = false
		bar.CastShadow = false
		previous = point
	end
end

function Props.pole(parent, at, height)
	local add = Build.kit(parent, at)
	add("Pole", v3(height, 0.8, 0.8), cf(0, height / 2, 0) * Upright, rgb(96, 78, 62), Material.Wood, cylinder())
	add("CrossArm", v3(0.35, 0.4, 5.4), cf(0, height - 1.4, 0), DARK_WOOD, Material.Wood)
	for _, z in { -2.3, 0, 2.3 } do
		add("Insulator", v3(0.5, 0.34, 0.34), cf(0, height - 0.95, z) * Upright, rgb(196, 204, 200), Material.Glass, cylinder())
	end
end

function Props.fence(parent, x0, x1, z)
	local add = Build.kit(parent, cf(0, 0, z))
	local middle, length = (x0 + x1) / 2, x1 - x0
	for x = x0, x1, 12 do
		add("FencePost", v3(6.4, 0.3, 0.3), cf(x, 3.2, 0) * Upright, STEEL, Material.CorrodedMetal, cylinder())
		add("FenceArm", v3(0.18, 1.2, 0.18), cf(x, 6.7, 0.35) * CFrame.Angles(0.7, 0, 0), STEEL, Material.CorrodedMetal)
	end
	for _, y in { 0.7, 1.7, 2.7, 3.7, 4.7, 5.7 } do
		add("FenceWire", v3(length, 0.06, 0.06), cf(middle, y, 0), rgb(150, 150, 146), Material.Metal, { CastShadow = false })
	end
	for _, offset in { { 6.6, 0.25 }, { 7.0, 0.62 } } do
		add("Barbed", v3(length, 0.09, 0.09), cf(middle, offset[1], offset[2]), RUST, Material.CorrodedMetal, { CastShadow = false })
	end
	-- One invisible wall is enough to stop players.
	add("FenceBlock", v3(length, 9, 0.3), cf(middle, 4.5, 0), STEEL, nil, { Transparency = 1, CastShadow = false })
end

function Props.sentryHut(parent, at)
	local add = Build.kit(parent, at)
	local red, white = rgb(158, 46, 38), rgb(222, 216, 202)
	for i = 0, 8 do
		local y = 0.5 + i * 0.9
		local color = if i % 2 == 0 then red else white
		add("HutBack", v3(4.4, 0.9, 0.24), cf(0, y, 2), color, Material.WoodPlanks)
		for _, x in { -2.1, 2.1 } do
			add("HutSide", v3(0.24, 0.9, 4), cf(x, y, 0), color, Material.WoodPlanks)
			add("HutPost", v3(0.4, 0.9, 0.4), cf(x, y, -2), color, Material.Wood)
		end
	end
	add("HutFloor", v3(4.6, 0.2, 4.4), cf(0, 0.12, 0), DARK_WOOD, Material.WoodPlanks)
	add("HutCounter", v3(3.8, 0.2, 0.9), cf(0, 3.6, 1.4), DARK_WOOD, Material.Wood)
	for _, side in { -1, 1 } do
		add("HutRoof", v3(3.2, 0.24, 5.4), cf(side * 1.36, 9, 0) * CFrame.Angles(0, 0, side * -0.5), rgb(112, 54, 44), Material.CorrodedMetal)
	end
end

-- The flag of Veldmark: a gold star on green and cream.
function Props.flag(parent, at, height)
	local add = Build.kit(parent, at)
	add("FlagPole", v3(height, 0.34, 0.34), cf(0, height / 2, 0) * Upright, rgb(188, 186, 178), Material.Metal, cylinder())
	add("FlagBall", v3(0.6, 0.6, 0.6), cf(0, height + 0.2, 0), rgb(206, 170, 70), Material.Metal, { Shape = Enum.PartType.Ball })
	for i = 0, 5 do
		local wave = math.sin(i * 1.1) * 0.28
		local turn = CFrame.Angles(0, math.cos(i * 1.1) * -0.24, 0)
		local x, drop = 0.8 + i * 1.12, i * -0.06
		add("Flag", v3(1.16, 2, 0.06), cf(x, height - 1.4 + drop, wave) * turn, rgb(48, 92, 66), Material.Fabric)
		add("Flag", v3(1.16, 2, 0.06), cf(x, height - 3.4 + drop, wave) * turn, rgb(222, 212, 184), Material.Fabric)
	end
	local badge = add("FlagStar", v3(1.7, 1.7, 0.1), cf(2.9, height - 2.5, 0.3), rgb(48, 92, 66), nil, { Transparency = 1 })
	for _, face in { Enum.NormalId.Front, Enum.NormalId.Back } do
		Build.sign(badge, face, "★", rgb(212, 170, 58), nil, 40, Enum.Font.GothamBold)
	end
end

function Props.billboard(parent, at, text)
	local add = Build.kit(parent, at)
	for _, x in { -6, 6 } do
		add("BillboardLeg", v3(0.6, 14, 0.6), cf(x, 7, 0.4), DARK_WOOD, Material.Wood)
	end
	add("BillboardFrame", v3(17, 8, 0.4), cf(0, 10.6, 0), DARK_WOOD, Material.WoodPlanks)
	local face = add("Billboard", v3(16, 7, 0.1), cf(0, 10.6, -0.26), rgb(196, 206, 196), Material.Metal)
	add("Hills", v3(16, 2.2, 0.06), cf(0, 8.2, -0.34), rgb(96, 128, 78), Material.Fabric)
	add("Sun", v3(0.06, 2.4, 2.4), cf(4.6, 12.2, -0.33) * Sideways, rgb(232, 180, 84), nil, cylinder())
	Build.sign(face, Enum.NormalId.Front, text, rgb(46, 72, 56), nil, 30)
end

function Props.table(parent, at, length)
	local add = Build.kit(parent, at)
	for i = 0, 3 do
		add("TableTop", v3(length, 0.2, 0.92), cf(0, 3, -1.41 + i * 0.94), WOOD, Material.Wood)
	end
	for _, x in { -length / 2 + 0.4, length / 2 - 0.4 } do
		for _, z in { -1.5, 1.5 } do
			add("TableLeg", v3(0.34, 2.9, 0.34), cf(x, 1.45, z), DARK_WOOD, Material.Wood)
		end
		add("TableBrace", v3(0.2, 0.3, 3), cf(x, 0.9, 0), DARK_WOOD, Material.Wood)
	end
end

function Props.mailbox(parent, at)
	local add = Build.kit(parent, at)
	local blue = rgb(44, 70, 112)
	add("MailLeg", v3(0.4, 2, 0.4), cf(0, 1, 0), BLACK, Material.Metal)
	add("MailBox", v3(1.8, 1.9, 1.4), cf(0, 2.9, 0), blue, Material.Metal)
	add("MailTop", v3(1.8, 1.4, 1.4), cf(0, 3.85, 0), blue, Material.Metal, cylinder())
	add("MailSlot", v3(1.2, 0.14, 0.1), cf(0, 3.5, -0.7), BLACK)
	local plate = add("MailPlate", v3(1.3, 0.4, 0.06), cf(0, 2.8, -0.72), rgb(222, 216, 202))
	Build.sign(plate, Enum.NormalId.Front, "POST", blue, nil, 60)
end

-- Seized goods. The origin is the surface they rest on.
local goods = {
	["Untaxed Cheese"] = function(add)
		add("Cheese", v3(0.7, 1.5, 1.5), cf(0, 0.35, 0) * Upright, rgb(232, 190, 74), Material.Plastic, cylinder())
		add("CheeseRind", v3(0.5, 1.56, 1.56), cf(0, 0.35, 0) * Upright, rgb(188, 82, 46), Material.Plastic, cylinder())
		add("CheeseSlice", v3(0.8, 0.6, 0.8), cf(0.3, 1.02, 0), rgb(240, 206, 100), Material.Plastic, { Class = "WedgePart" })
	end,
	["Bootleg Fireworks"] = function(add)
		for i = -1, 1 do
			add("Rocket", v3(1.5, 0.4, 0.4), cf(i * 0.5, 0.85, 0) * Upright, if i == 0 then rgb(54, 92, 160) else rgb(196, 52, 44), Material.Fabric, cylinder())
			add("Tip", v3(0.3, 0.22, 0.22), cf(i * 0.5, 1.72, 0) * Upright, rgb(236, 190, 70), nil, cylinder())
		end
		add("Strap", v3(1.7, 0.22, 0.5), cf(0, 0.8, 0), rgb(60, 48, 40), Material.Leather)
	end,
	["Counterfeit Cash"] = function(add)
		for i = 0, 3 do
			local at = cf((i % 2) * 0.85 - 0.42, 0.2 + (i // 2) * 0.38, 0) * CFrame.Angles(0, i * 0.12, 0)
			add("Cash", v3(0.78, 0.36, 1.3), at, rgb(128, 156, 112), Material.Fabric)
			add("CashBand", v3(0.8, 0.38, 0.3), at, rgb(226, 220, 200), Material.Fabric)
		end
	end,
	["Fake Passport Stamps"] = function(add)
		-- An ink pad, two square rubber stamps and a page of test prints.
		add("StampBox", v3(1.1, 0.24, 0.8), cf(-0.45, 0.12, 0.35), rgb(52, 54, 60), Material.Metal)
		add("InkPad", v3(0.94, 0.06, 0.64), cf(-0.45, 0.25, 0.35), rgb(74, 48, 128), Material.Fabric)
		local page = add("TestPage", v3(1.2, 0.03, 1.5), cf(0.75, 0.03, 0.1) * CFrame.Angles(0, 0.2, 0), rgb(232, 226, 208), Material.Fabric)
		Build.sign(page, Enum.NormalId.Top, "★ ◆\n● ▲", rgb(92, 62, 142), nil, 60, Enum.Font.GothamBold)
		for i, x in { -0.75, -0.05 } do
			local at = cf(x, 0, -0.5) * CFrame.Angles(0, i * 0.35, 0)
			add("StampFoot", v3(0.56, 0.22, 0.56), at * cf(0, 0.11, 0), rgb(150, 52, 44), Material.Rubber)
			add("StampBlock", v3(0.5, 0.3, 0.5), at * cf(0, 0.36, 0), rgb(150, 108, 66), Material.Wood)
			add("StampHandle", v3(0.62, 0.34, 0.2), at * cf(0, 0.66, 0), rgb(116, 80, 48), Material.Wood)
		end
	end,
	["Rare Bird Eggs"] = function(add)
		add("Nest", v3(0.5, 1.6, 1.6), cf(0, 0.25, 0) * Upright, rgb(126, 98, 62), Material.Grass, cylinder())
		for i = 0, 3 do
			local a = i * 1.57
			add("Egg", v3(0.6, 0.6, 0.6), cf(math.cos(a) * 0.36, 0.62, math.sin(a) * 0.36), if i % 2 == 0 then rgb(150, 196, 200) else rgb(212, 204, 180), nil, { Shape = Enum.PartType.Ball })
		end
	end,
	["Stolen Painting"] = function(add)
		add("PaintingFrame", v3(2.1, 1.6, 0.16), cf(0, 0.9, 0) * CFrame.Angles(0.2, 0, 0), rgb(190, 150, 66), Material.Metal)
		local canvas = add("Canvas", v3(1.7, 1.2, 0.18), cf(0, 0.9, 0) * CFrame.Angles(0.2, 0, 0), rgb(92, 124, 140), Material.Fabric)
		add("PaintedHill", v3(1.7, 0.45, 0.2), cf(0, 0.55, -0.07) * CFrame.Angles(0.2, 0, 0), rgb(110, 128, 74), Material.Fabric)
		canvas.CastShadow = false
	end,
	["Golden Statue"] = function(add)
		local gold = rgb(226, 178, 64)
		add("StatueBase", v3(1, 0.3, 1), cf(0, 0.15, 0), rgb(60, 48, 42), Material.Marble)
		add("StatueBody", v3(1, 0.55, 0.55), cf(0, 0.8, 0) * Upright, gold, Material.Metal, cylinder({ Reflectance = 0.25 }))
		add("StatueArms", v3(1.1, 0.2, 0.2), cf(0, 1.15, 0) * CFrame.Angles(0, 0, 0.3), gold, Material.Metal, { Reflectance = 0.25 })
		add("StatueHead", v3(0.5, 0.5, 0.5), cf(0, 1.5, 0), gold, Material.Metal, { Shape = Enum.PartType.Ball, Reflectance = 0.25 })
	end,
}

function Props.goods(parent, at, name)
	local kit = Build.kit(parent, at)
	goods[name](function(...)
		local part = kit(...)
		part.CanCollide = false
		return part
	end)
end

return Props
