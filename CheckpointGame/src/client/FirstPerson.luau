-- What you see of yourself: a crosshair, a light sway while walking, and your own
-- hand holding the UV lamp or the crowbar.
local Players = game:GetService("Players")
local ProximityPromptService = game:GetService("ProximityPromptService")
local RunService = game:GetService("RunService")
local Workspace = game:GetService("Workspace")

local Panels = require(script.Parent.Panels)
local UI = require(script.Parent.UI)

local FirstPerson = {}

local v3, cf, rgb = Vector3.new, CFrame.new, Color3.fromRGB
local Material = Enum.Material
local SIDEWAYS = CFrame.Angles(0, math.pi / 2, 0) -- cylinders point along X

local HIDDEN = cf(0.9, -5, -1.2)
local READY = cf(1.05, -1.15, -1.9) * CFrame.Angles(0.12, 0.1, 0)
local USING = cf(0.62, -0.72, -1.7) * CFrame.Angles(0.1, 0.08, 0)

local tools = {}
local using -- "Scan" or "Pry" while that button is held
local heldPrompt
local ready = false

local function newTool(name, parent)
	local tool = { parts = {}, offsets = {}, at = HIDDEN }
	local function add(partName, size, offset, color, material, cylinder)
		local part = Instance.new("Part")
		part.Name = name .. partName
		part.Anchored = true
		part.CanCollide = false
		part.CanQuery = false
		part.CanTouch = false
		part.CastShadow = false
		part.Size = size
		part.Color = color
		part.Material = material
		if cylinder then
			part.Shape = Enum.PartType.Cylinder
		end
		part.Parent = parent
		table.insert(tool.parts, part)
		table.insert(tool.offsets, offset)
		return part
	end

	-- A rolled-up shirt sleeve, forearm and hand.
	local skin = rgb(224, 180, 146)
	tool.skin = {
		add("Hand", v3(0.44, 0.46, 0.5), cf(0, -0.04, 0.12), skin, Material.SmoothPlastic),
		add("Forearm", v3(0.4, 0.42, 0.9), cf(0.06, -0.12, 0.75) * CFrame.Angles(-0.1, 0.06, 0), skin, Material.SmoothPlastic),
		add("Thumb", v3(0.14, 0.16, 0.4), cf(-0.24, 0.12, -0.04) * CFrame.Angles(0, 0.3, 0), skin, Material.SmoothPlastic),
	}
	add("Cuff", v3(0.6, 0.62, 0.26), cf(0.1, -0.17, 1.24) * CFrame.Angles(-0.1, 0.06, 0), rgb(146, 182, 214), Material.Fabric)
	add("Sleeve", v3(0.56, 0.58, 1.2), cf(0.16, -0.25, 1.9) * CFrame.Angles(-0.1, 0.06, 0), rgb(118, 158, 198), Material.Fabric)
	tools[name] = tool
	return tool, add
end

local function buildTools(parent)
	local lamp, addLamp = newTool("Scan", parent)
	local case = rgb(44, 46, 48)
	addLamp("Body", v3(1.3, 0.32, 0.32), cf(0, 0, -0.35) * SIDEWAYS, case, Material.Metal, true)
	addLamp("Grip", v3(0.5, 0.36, 0.36), cf(0, 0, -0.55) * SIDEWAYS, rgb(30, 30, 32), Material.Rubber, true)
	addLamp("Head", v3(0.42, 0.56, 0.56), cf(0, 0, -1.1) * SIDEWAYS, case, Material.Metal, true)
	addLamp("Ring", v3(0.08, 0.62, 0.62), cf(0, 0, -1.3) * SIDEWAYS, rgb(150, 124, 62), Material.Metal, true)
	lamp.lens = addLamp("Lens", v3(0.03, 0.48, 0.48), cf(0, 0, -1.34) * SIDEWAYS, rgb(70, 50, 100), Material.Glass, true)
	local emitter = addLamp("Emitter", v3(0.1, 0.1, 0.1), cf(0, 0, -1.4), case, Material.Metal)
	emitter.Transparency = 1
	lamp.light = UI.new("SpotLight", {
		Parent = emitter,
		Face = Enum.NormalId.Front,
		Color = rgb(140, 70, 255),
		Range = 16,
		Angle = 60,
		Brightness = 6,
		Enabled = false,
	})

	local _, addBar = newTool("Pry", parent)
	local steel = rgb(126, 44, 36)
	addBar("Bar", v3(2.4, 0.2, 0.2), cf(0, 0.02, -0.95) * SIDEWAYS, steel, Material.Metal, true)
	addBar("Claw", v3(0.3, 0.12, 0.5), cf(0, 0.12, -2.2) * CFrame.Angles(0.6, 0, 0), rgb(150, 150, 150), Material.Metal)
end

function FirstPerson.setReady(value)
	ready = value
end

-- Use the player's own skin color once their character has loaded.
local function matchSkin(character)
	local head = character:FindFirstChild("Head")
	if head then
		for _, tool in tools do
			for _, part in tool.skin do
				part.Color = head.Color
			end
		end
	end
end

function FirstPerson.start(gui)
	local camera = Workspace.CurrentCamera
	local player = Players.LocalPlayer
	camera.FieldOfView = 74

	UI.frame({
		Name = "Crosshair",
		Parent = gui,
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.5),
		Size = UDim2.fromOffset(6, 6),
		BackgroundColor3 = Color3.new(1, 1, 1),
		BackgroundTransparency = 0.35,
		ZIndex = 0,
	}, { UI.corner(3) })

	local holder = Instance.new("Folder")
	holder.Name = "ViewModel"
	holder.Parent = camera
	buildTools(holder)

	ProximityPromptService.PromptButtonHoldBegan:Connect(function(prompt)
		if tools[prompt.Name] then
			using, heldPrompt = prompt.Name, prompt
		end
	end)
	ProximityPromptService.PromptButtonHoldEnded:Connect(function()
		using, heldPrompt = nil, nil
	end)

	local stride, lastCharacter = 0, nil
	RunService:BindToRenderStep("FirstPerson", Enum.RenderPriority.Camera.Value + 1, function(dt)
		-- Prying a panel open removes its prompt, and then the release may never be reported.
		if heldPrompt and (heldPrompt.Parent == nil or not heldPrompt.Enabled) then
			using, heldPrompt = nil, nil
		end

		local character = player.Character
		local humanoid = character and character:FindFirstChildOfClass("Humanoid")
		local walking = 0
		if humanoid then
			if character ~= lastCharacter then
				lastCharacter = character
				matchSkin(character)
			end
			walking = humanoid.MoveDirection.Magnitude
			stride += dt * walking * humanoid.WalkSpeed * 0.62
			humanoid.CameraOffset = v3(math.cos(stride) * 0.05, math.abs(math.sin(stride)) * 0.09, 0) * walking
		end

		local lamp = tools.Scan
		lamp.light.Enabled = using == "Scan"
		lamp.lens.Material = if using == "Scan" then Material.Neon else Material.Glass
		lamp.lens.Color = if using == "Scan" then rgb(170, 110, 255) else rgb(70, 50, 100)

		local time = os.clock()
		local sway = cf(math.cos(stride) * 0.05 * walking, -math.abs(math.sin(stride)) * 0.06 * walking + math.sin(time * 1.6) * 0.012, 0)
		for name, tool in tools do
			local goal = HIDDEN
			if using == name then
				goal = USING
				if name == "Pry" then
					goal *= CFrame.Angles(math.sin(time * 11) * 0.16, 0, 0)
				end
			elseif name == "Scan" and ready and not using and not Panels.anyOpen() then
				goal = READY
			end
			tool.at = tool.at:Lerp(goal, 1 - math.exp(-13 * dt))

			local base = camera.CFrame * tool.at * sway
			local cframes = table.create(#tool.offsets)
			for i, offset in tool.offsets do
				cframes[i] = base * offset
			end
			Workspace:BulkMoveTo(tool.parts, cframes, Enum.BulkMoveMode.FireCFrameChanged)
		end
	end)
end

return FirstPerson
