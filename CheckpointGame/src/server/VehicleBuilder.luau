-- Builds a car from parts. Local axes: +X is forward, +Z is the driver's side.
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Build = require(script.Parent.Build)
local Catalog = require(ReplicatedStorage.Shared.Catalog)

local VehicleBuilder = {}

local GLASS = Color3.fromRGB(150, 185, 200)
local RUBBER = Color3.fromRGB(28, 28, 30)
local CHROME = Color3.fromRGB(170, 172, 176)
local WOOD = Color3.fromRGB(150, 112, 70)
local SKIN = {
	Color3.fromRGB(242, 208, 172),
	Color3.fromRGB(214, 164, 122),
	Color3.fromRGB(160, 110, 76),
	Color3.fromRGB(108, 72, 50),
}
local COATS = {
	Color3.fromRGB(94, 74, 58),
	Color3.fromRGB(64, 78, 98),
	Color3.fromRGB(110, 54, 54),
	Color3.fromRGB(70, 92, 72),
}

local v3 = Vector3.new

local function wheels(add, frontX, rearX, z)
	for _, x in { frontX, rearX } do
		for _, side in { -1, 1 } do
			-- Cylinders point along X, so turn them to face sideways.
			add("Wheel", v3(1.1, 2.8, 2.8), CFrame.new(x, 1.4, side * z) * CFrame.Angles(0, math.pi / 2, 0), RUBBER, nil, { Shape = Enum.PartType.Cylinder })
			add("Hub", v3(1.2, 1.3, 1.3), CFrame.new(x, 1.4, side * z) * CFrame.Angles(0, math.pi / 2, 0), CHROME, Enum.Material.Metal, { Shape = Enum.PartType.Cylinder })
		end
	end
end

local function lightsAndPlates(add, frontX, rearX, plate)
	for _, side in { -1, 1 } do
		add("Headlight", v3(0.3, 0.8, 1.3), CFrame.new(frontX, 2.9, side * 2.9), Color3.fromRGB(255, 240, 200), Enum.Material.Neon)
		add("Taillight", v3(0.3, 0.8, 1.1), CFrame.new(rearX, 2.9, side * 3), Color3.fromRGB(170, 30, 30), Enum.Material.Neon)
	end
	add("Bumper", v3(0.6, 0.7, 8.2), CFrame.new(frontX, 1.5, 0), CHROME, Enum.Material.Metal)
	add("Bumper", v3(0.6, 0.7, 8.2), CFrame.new(rearX, 1.5, 0), CHROME, Enum.Material.Metal)

	local white, ink = Color3.fromRGB(238, 236, 224), Color3.fromRGB(24, 24, 28)
	local front = add("FrontPlate", v3(0.2, 1, 3.2), CFrame.new(frontX + 0.4, 2.3, 0), white)
	local rear = add("RearPlate", v3(0.2, 1, 3.2), CFrame.new(rearX - 0.4, 2.3, 0), white)
	Build.sign(front, Enum.NormalId.Right, plate, ink, white, 50)
	Build.sign(rear, Enum.NormalId.Left, plate, ink, white, 50)
end

-- A cabin with open side windows, so the driver is easy to see and talk to.
local function cabin(add, body, centerX, length)
	local half = length / 2
	add("Roof", v3(length, 0.4, 7.2), CFrame.new(centerX, 7, 0), body)
	add("Windshield", v3(0.3, 3, 6.8), CFrame.new(centerX + half - 0.2, 5.3, 0), GLASS, Enum.Material.Glass, { Transparency = 0.6 })
	add("RearGlass", v3(0.3, 3, 6.8), CFrame.new(centerX - half + 0.2, 5.3, 0), GLASS, Enum.Material.Glass, { Transparency = 0.6 })
	for _, x in { centerX + half - 0.2, centerX - half + 0.2 } do
		for _, side in { -1, 1 } do
			add("Pillar", v3(0.45, 3, 0.45), CFrame.new(x, 5.3, side * 3.4), body)
		end
	end
end

local layouts = {
	Sedan = function(add, spot, body, plate)
		add("Chassis", v3(18, 2.2, 7.8), CFrame.new(0, 2.4, 0), body)
		spot("Hood", v3(9.4, 3.8, 0), v3(5, 0.4, 7.4), CFrame.new(6.2, 3.7, 0), body)
		spot("Trunk", v3(-9.4, 3.8, 0), v3(3.6, 0.4, 7.4), CFrame.new(-7, 3.7, 0), body)
		spot("LeftDoor", v3(1.5, 3.6, -4.6), v3(6, 1.9, 0.3), CFrame.new(-0.6, 2.5, -4.05), body)
		spot("RightDoor", v3(1.5, 3.6, 4.6), v3(6, 1.9, 0.3), CFrame.new(-0.6, 2.5, 4.05), body)
		cabin(add, body, -0.8, 8.6)
		add("FrontSeat", v3(1.8, 1, 6), CFrame.new(1, 4, 0), Color3.fromRGB(70, 58, 50), Enum.Material.Fabric)
		spot("BackSeat", v3(-5, 4.6, 4.6), v3(2, 1.2, 6), CFrame.new(-3.4, 4.1, 0), Color3.fromRGB(70, 58, 50), Enum.Material.Fabric)
		wheels(add, 5.6, -5.6, 3.9)
		lightsAndPlates(add, 9.05, -9.05, plate)
		return v3(1, 4.5, 1.7)
	end,

	Van = function(add, spot, body, plate)
		add("Chassis", v3(20, 2.2, 7.8), CFrame.new(0, 2.4, 0), body)
		spot("Hood", v3(10.4, 3.8, 0), v3(3.4, 0.4, 7.4), CFrame.new(8.1, 3.7, 0), body)
		cabin(add, body, 3.6, 5.4)
		add("CargoBox", v3(10.6, 5.6, 7.8), CFrame.new(-4.5, 6.2, 0), body)
		spot("LeftPanel", v3(-6.4, 4.4, -4.8), v3(7, 3.6, 0.3), CFrame.new(-4.6, 6, -4.05), body)
		spot("RightPanel", v3(-4.6, 4.4, 4.8), v3(7, 3.6, 0.3), CFrame.new(-4.6, 6, 4.05), body)
		spot("RearDoors", v3(-10.6, 4.4, 0), v3(0.3, 4.6, 6.8), CFrame.new(-9.95, 6.1, 0), body)
		spot("RoofRack", v3(1, 4.8, -4.8), v3(6, 1.4, 5), CFrame.new(-4.6, 9.7, 0), WOOD, Enum.Material.WoodPlanks)
		add("FrontSeat", v3(1.8, 1, 6), CFrame.new(3, 4, 0), Color3.fromRGB(70, 58, 50), Enum.Material.Fabric)
		wheels(add, 6.2, -6.2, 3.9)
		lightsAndPlates(add, 10.05, -10.05, plate)
		return v3(3, 4.5, 1.7)
	end,

	Pickup = function(add, spot, body, plate)
		add("Chassis", v3(20, 2.2, 7.8), CFrame.new(0, 2.4, 0), body)
		spot("Hood", v3(10.4, 3.8, 0), v3(4.6, 0.4, 7.4), CFrame.new(7.4, 3.7, 0), body)
		cabin(add, body, 2.4, 5.4)
		spot("LeftDoor", v3(3.4, 3.6, -4.6), v3(4.4, 1.9, 0.3), CFrame.new(2.4, 2.5, -4.05), body)
		spot("RightDoor", v3(3.4, 3.6, 4.6), v3(4.4, 1.9, 0.3), CFrame.new(2.4, 2.5, 4.05), body)
		add("BedWall", v3(9.4, 1.6, 0.4), CFrame.new(-5.2, 4.3, -3.7), body)
		add("BedWall", v3(9.4, 1.6, 0.4), CFrame.new(-5.2, 4.3, 3.7), body)
		add("Tailgate", v3(0.4, 1.6, 7.4), CFrame.new(-9.8, 4.3, 0), body)
		spot("CrateA", v3(-2.2, 4.6, -4.6), v3(2.6, 2.6, 2.6), CFrame.new(-1.9, 4.8, -1.7), WOOD, Enum.Material.WoodPlanks)
		spot("CrateB", v3(-5, 4.6, 4.6), v3(2.6, 2.6, 2.6), CFrame.new(-5, 4.8, 1.6), WOOD, Enum.Material.WoodPlanks)
		spot("CrateC", v3(-8.2, 4.6, -4.6), v3(2.6, 2.6, 2.6), CFrame.new(-8, 4.8, -1.2), WOOD, Enum.Material.WoodPlanks)
		add("FrontSeat", v3(1.8, 1, 6), CFrame.new(1.8, 4, 0), Color3.fromRGB(70, 58, 50), Enum.Material.Fabric)
		wheels(add, 6.2, -6.2, 3.9)
		lightsAndPlates(add, 10.05, -10.05, plate)
		return v3(1.8, 4.5, 1.7)
	end,
}

local function addDriver(add, seat, look)
	local coat = COATS[look % #COATS + 1]
	local skin = SKIN[look % #SKIN + 1]
	add("DriverTorso", v3(1, 1.8, 1.8), CFrame.new(seat + v3(0, 0.6, 0)), coat, Enum.Material.Fabric)
	-- The head is turned toward the officer; a part's front face points along its -Z.
	local head = add("DriverHead", v3(1.15, 1.15, 1.15), CFrame.new(seat + v3(0, 2, 0)) * CFrame.Angles(0, math.pi, 0), skin)
	Build.make("Decal", { Name = "Face", Texture = "rbxasset://textures/face.png", Face = Enum.NormalId.Front }, head)
	add("DriverHat", v3(1.35, 0.4, 1.35), CFrame.new(seat + v3(0, 2.7, 0)), coat, Enum.Material.Fabric)

	local bubble = Build.make("BillboardGui", {
		Name = "Speech",
		Size = UDim2.fromOffset(260, 60),
		StudsOffsetWorldSpace = v3(0, 4.5, 1),
		MaxDistance = 70,
		AlwaysOnTop = true,
		Enabled = false,
	}, head)
	local label = Build.make("TextLabel", {
		Name = "Label",
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = Color3.fromRGB(250, 248, 240),
		TextColor3 = Color3.fromRGB(30, 30, 34),
		Font = Enum.Font.GothamMedium,
		TextSize = 16,
		TextWrapped = true,
		Text = "",
	}, bubble)
	Build.make("UICorner", { CornerRadius = UDim.new(0, 12) }, label)
	return head, bubble
end

-- Returns { model, spots = { [id] = { part, scan, pry } }, papers, speech }
function VehicleBuilder.build(traveler, cframe, look, parent)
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

	local root = add("Root", v3(1, 1, 1), CFrame.new(), body, nil, { Transparency = 1, CanQuery = false, CanTouch = false })
	model.PrimaryPart = root

	local car = { model = model, spots = {} }
	-- `reach` is where a player stands to use the spot, just outside the car.
	local function spot(id, reach, size, offset, color, material)
		local part = add(id, size, offset, color:Lerp(Color3.new(1, 1, 1), 0.06), material)
		local handle = Build.make("Attachment", { Name = "Reach", CFrame = offset:ToObjectSpace(CFrame.new(reach)) }, part)
		car.spots[id] = { part = part, handle = handle }
	end

	local seat = layouts[vehicle.model](add, spot, body, vehicle.plate)
	car.head, car.speech = addDriver(add, seat, look)

	for _, entry in spec.spots do
		local slot = car.spots[entry.id]
		slot.label = entry.label
		slot.scan = Build.prompt(slot.handle, "Scan", entry.label, "UV scan", Enum.KeyCode.E, 0.8, 7)
		slot.pry = Build.prompt(slot.handle, "Pry", entry.label, "Pry open", Enum.KeyCode.F, 2, 7)
		slot.pry.UIOffset = Vector2.new(0, 76)
		slot.scan.Enabled = false
		slot.pry.Enabled = false
	end

	-- Sits just outside the driver's window.
	local window = add("Window", v3(0.5, 0.5, 0.5), CFrame.new(seat + v3(0, 1.5, 3.2)), body, nil, { Transparency = 1, CanQuery = false })
	car.papers = Build.prompt(window, "Papers", "Driver", "Check papers", Enum.KeyCode.E, 0, 9)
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
	return car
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

function VehicleBuilder.setSolid(car, solid)
	for _, part in car.model:GetChildren() do
		if part:IsA("BasePart") and part.Name ~= "Root" and part.Name ~= "Window" then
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
		Size = UDim2.fromOffset(150, 28),
		StudsOffsetWorldSpace = v3(0, 2, 0),
		MaxDistance = 45,
		AlwaysOnTop = true,
	}, slot.part)
	local label = Build.make("TextLabel", {
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = color,
		TextColor3 = Color3.new(1, 1, 1),
		Font = Enum.Font.GothamBold,
		TextSize = 14,
		Text = text,
	}, gui)
	Build.make("UICorner", { CornerRadius = UDim.new(0, 6) }, label)
end

function VehicleBuilder.showScan(slot, residue)
	if residue then
		tag(slot, "UV RESIDUE", Color3.fromRGB(140, 60, 220))
		local glow = slot.part:FindFirstChild("Glow")
			or Build.make("Highlight", {
				Name = "Glow",
				FillColor = Color3.fromRGB(150, 70, 255),
				OutlineColor = Color3.fromRGB(200, 150, 255),
				FillTransparency = 0.5,
				DepthMode = Enum.HighlightDepthMode.Occluded,
			}, slot.part)
		glow.Enabled = true
	else
		tag(slot, "Looks clean", Color3.fromRGB(80, 90, 100))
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
	slot.part.Transparency = 0.55
	slot.part.CFrame *= CFrame.new(0, 0.25, 0) * CFrame.Angles(math.rad(6), 0, math.rad(5))

	if item then
		tag(slot, item.name, Color3.fromRGB(190, 50, 40))
		Build.part(car.model, "Contraband", v3(1.4, 1.4, 1.4), slot.part.CFrame * CFrame.new(0, 1.1, 0), item.color, Enum.Material.Neon, { CanCollide = false })
	else
		tag(slot, "Empty", Color3.fromRGB(80, 90, 100))
	end
end

return VehicleBuilder
