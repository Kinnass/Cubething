-- People made of parts: guards, drivers and prisoners.
-- They face -Z. The origin is between the feet, or at the hips when seated.
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Build = require(script.Parent.Build)
local Catalog = require(ReplicatedStorage.Shared.Catalog)

local Npc = {}

local v3, cf, rgb = Vector3.new, CFrame.new, Color3.fromRGB
local Material = Enum.Material
local INK = rgb(26, 24, 24)

local outfits = {
	Guard = { top = rgb(38, 46, 66), legs = rgb(34, 40, 56), boots = rgb(24, 22, 22), vest = rgb(196, 214, 48), hat = "Cap" },
	Officer = { top = rgb(118, 158, 198), legs = rgb(62, 64, 70), boots = rgb(30, 26, 24), hat = "Cap" },
	Prisoner = { top = rgb(198, 112, 48), legs = rgb(190, 104, 44), boots = rgb(60, 56, 52) },
}

local function head(add, at, look)
	local skin = Catalog.Skins[look.skin]
	local hair = Catalog.Hair[look.hair]
	local shade = skin:Lerp(Color3.new(0, 0, 0), 0.18)

	add("Neck", v3(0.5, 0.4, 0.5), at * cf(0, -0.65, 0.02), shade)
	add("Head", v3(0.96, 1.12, 0.98), at, skin)
	add("Jaw", v3(0.8, 0.3, 0.9), at * cf(0, -0.52, -0.04), skin)
	for _, side in { -1, 1 } do
		add("Ear", v3(0.1, 0.28, 0.2), at * cf(side * 0.52, -0.02, 0.04), shade)
		add("Eye", v3(0.2, 0.11, 0.05), at * cf(side * 0.22, 0.08, -0.49), rgb(236, 234, 228))
		add("Pupil", v3(0.09, 0.11, 0.05), at * cf(side * 0.22, 0.08, -0.5), INK)
		add("Brow", v3(0.28, 0.07, 0.08), at * cf(side * 0.22, 0.23, -0.49) * CFrame.Angles(0, 0, side * 0.05), hair)
	end
	add("Nose", v3(0.17, 0.3, 0.2), at * cf(0, -0.08, -0.56), shade)
	add("Mouth", v3(0.34, 0.05, 0.05), at * cf(0, -0.32, -0.49), rgb(120, 62, 56))

	add("HairTop", v3(1.04, 0.26, 1.06), at * cf(0, 0.55, 0.03), hair, Material.Fabric)
	add("HairBack", v3(1.04, 0.8, 0.24), at * cf(0, 0.2, 0.46), hair, Material.Fabric)
	if look.beard then
		add("Beard", v3(0.9, 0.42, 0.3), at * cf(0, -0.5, -0.4), hair, Material.Fabric)
		add("Moustache", v3(0.46, 0.1, 0.1), at * cf(0, -0.23, -0.52), hair, Material.Fabric)
	end
	if look.glasses then
		for _, side in { -1, 1 } do
			add("Lens", v3(0.34, 0.26, 0.03), at * cf(side * 0.23, 0.07, -0.57), rgb(180, 205, 215), Material.Glass, { Transparency = 0.65 })
			add("Frame", v3(0.4, 0.05, 0.05), at * cf(side * 0.23, 0.21, -0.57), INK)
			add("Frame", v3(0.4, 0.05, 0.05), at * cf(side * 0.23, -0.07, -0.57), INK)
			add("Temple", v3(0.04, 0.05, 0.6), at * cf(side * 0.5, 0.14, -0.28), INK)
		end
	end
end

local function hat(add, at, kind, color)
	if kind == "Cap" then
		add("CapBand", v3(0.3, 1.2, 1.2), at * cf(0, 0.6, 0) * Build.Upright, INK, Material.Fabric, Build.cylinder())
		add("CapCrown", v3(0.26, 1.56, 1.56), at * cf(0, 0.84, -0.03) * CFrame.Angles(0.1, 0, 0) * Build.Upright, color, Material.Fabric, Build.cylinder())
		add("CapVisor", v3(0.86, 0.06, 0.42), at * cf(0, 0.5, -0.7) * CFrame.Angles(-0.35, 0, 0), INK)
		add("CapBadge", v3(0.2, 0.22, 0.05), at * cf(0, 0.7, -0.64), rgb(214, 178, 76), Material.Metal)
	else
		add("FlatCap", v3(1.14, 0.26, 1.2), at * cf(0, 0.68, 0) * CFrame.Angles(-0.12, 0, 0), color, Material.Fabric)
		add("FlatCapPeak", v3(0.9, 0.08, 0.4), at * cf(0, 0.55, -0.66) * CFrame.Angles(-0.2, 0, 0), color, Material.Fabric)
	end
end

local function limb(add, name, from, to, width, color, handColor)
	local length = (to - from).Magnitude
	local aim = CFrame.lookAt(from, to)
	add(name, v3(width, width, length), aim * cf(0, 0, -length / 2), color, Material.Fabric)
	if handColor then
		add("Hand", v3(0.4, 0.26, 0.5), aim * cf(0, 0, -length - 0.2), handColor)
	end
	return aim * cf(0, 0, -length - 0.35)
end

-- pose: "Stand", "Sit" or "Drive" (right arm out of the window)
function Npc.build(add, origin, look, outfitName, pose)
	local outfit = outfits[outfitName]
		or { top = Catalog.Coats[look.coat], legs = rgb(66, 64, 62), boots = rgb(44, 36, 30), hat = if look.hat then "Flat" else nil }
	local skin = Catalog.Skins[look.skin]

	-- `base` is the hip line.
	local base = if pose == "Stand" then origin * cf(0, 2.35, 0) else origin
	for _, side in { -1, 1 } do
		if pose == "Stand" then
			add("Leg", v3(0.74, 2.1, 0.8), base * cf(side * 0.41, -1.1, 0), outfit.legs, Material.Fabric)
			add("Boot", v3(0.78, 0.42, 1.14), base * cf(side * 0.42, -2.14, -0.14), outfit.boots, Material.Leather)
		else
			add("Thigh", v3(0.74, 0.76, 1.7), base * cf(side * 0.42, 0, -0.7), outfit.legs, Material.Fabric)
			if pose == "Sit" then
				add("Shin", v3(0.68, 1.6, 0.72), base * cf(side * 0.42, -1.05, -1.3), outfit.legs, Material.Fabric)
				add("Boot", v3(0.72, 0.4, 1.1), base * cf(side * 0.42, -1.95, -1.42), outfit.boots, Material.Leather)
			end
		end
	end

	add("Belt", v3(1.64, 0.24, 0.92), base * cf(0, 0.14, 0), INK, Material.Leather)
	add("Buckle", v3(0.26, 0.2, 0.04), base * cf(0, 0.14, -0.48), rgb(190, 160, 80), Material.Metal)
	add("Torso", v3(1.6, 1.66, 0.88), base * cf(0, 1.06, 0), outfit.top, Material.Fabric)
	add("Shoulders", v3(1.96, 0.56, 0.8), base * cf(0, 1.68, 0), outfit.top, Material.Fabric, Build.cylinder())
	add("Collar", v3(0.76, 0.2, 0.7), base * cf(0, 1.98, 0), outfit.top:Lerp(Color3.new(1, 1, 1), 0.12), Material.Fabric)
	if outfit.vest then
		add("Vest", v3(1.68, 1.42, 0.96), base * cf(0, 1.04, 0), outfit.vest, Material.Fabric)
		for _, y in { 0.7, 1.25 } do
			add("Reflector", v3(1.7, 0.15, 0.98), base * cf(0, y, 0), rgb(206, 210, 212), Material.Metal)
		end
		local back = add("VestLabel", v3(1.2, 0.34, 0.02), base * cf(0, 1.0, 0.49), outfit.top)
		Build.sign(back, Enum.NormalId.Back, "BORDER", rgb(240, 240, 236), outfit.top, 90)
		local front = add("VestLabel", v3(1.0, 0.28, 0.02), base * cf(0, 1.0, -0.49), outfit.top)
		Build.sign(front, Enum.NormalId.Front, "BORDER", rgb(240, 240, 236), outfit.top, 90)
	end

	local function at(x, y, z)
		return (base * cf(x, y, z)).Position
	end
	local hand
	if pose == "Drive" then
		limb(add, "Arm", at(-1, 1.55, 0), at(-0.55, 0.95, -1.35), 0.5, outfit.top, skin)
		hand = limb(add, "Arm", at(1, 1.5, -0.1), at(2.5, 1.35, -0.35), 0.5, outfit.top, skin)
	elseif pose == "Sit" then
		limb(add, "Arm", at(-1.05, 1.55, 0), at(-0.62, 0.55, -0.9), 0.5, outfit.top, skin)
		limb(add, "Arm", at(1.05, 1.55, 0), at(0.62, 0.55, -0.9), 0.5, outfit.top, skin)
	elseif outfit.vest then
		-- Hands behind the back.
		limb(add, "Arm", at(-1.05, 1.55, 0), at(-0.85, 0.35, 0.5), 0.52, outfit.top, skin)
		limb(add, "Arm", at(1.05, 1.55, 0), at(0.85, 0.35, 0.5), 0.52, outfit.top, skin)
	else
		limb(add, "Arm", at(-1.05, 1.6, 0), at(-1.16, 0.2, -0.08), 0.52, outfit.top, skin)
		limb(add, "Arm", at(1.05, 1.6, 0), at(1.16, 0.2, -0.08), 0.52, outfit.top, skin)
	end

	-- Drivers turn to look at the officer.
	local headAt = base * cf(0, 2.72, 0) * CFrame.Angles(0, if pose == "Drive" then -1.1 else 0, 0)
	head(add, headAt, look)
	if outfit.hat then
		hat(add, headAt, outfit.hat, if outfit.hat == "Cap" then outfit.top else outfit.top:Lerp(INK, 0.35))
	end
	return hand
end

return Npc
