-- Small helpers for building things out of parts.
local Build = {}

function Build.make(className, props, parent)
	local instance = Instance.new(className)
	for key, value in props do
		instance[key] = value
	end
	instance.Parent = parent
	return instance
end

-- `extra` sets any other property. extra.Class picks another part class, such as WedgePart.
function Build.part(parent, name, size, cframe, color, material, extra)
	local part = Instance.new(if extra and extra.Class then extra.Class else "Part")
	part.Name = name
	part.Anchored = true
	part.Size = size
	part.CFrame = cframe
	part.Color = color
	part.Material = material or Enum.Material.SmoothPlastic
	part.TopSurface = Enum.SurfaceType.Smooth
	part.BottomSurface = Enum.SurfaceType.Smooth
	-- Shadows from tiny details cost a lot and add nothing.
	part.CastShadow = size.X + size.Y + size.Z > 2.5
	if extra then
		for key, value in extra do
			if key ~= "Class" then
				part[key] = value
			end
		end
	end
	part.Parent = parent
	return part
end

-- Returns a function that adds parts relative to `origin`.
function Build.kit(parent, origin)
	return function(name, size, offset, color, material, extra)
		return Build.part(parent, name, size, origin * offset, color, material, extra)
	end
end

-- Cylinders point along X. These turn them to stand up or lie sideways.
Build.Upright = CFrame.Angles(0, 0, math.pi / 2)
Build.Sideways = CFrame.Angles(0, math.pi / 2, 0)

function Build.cylinder(extra)
	local out = { Shape = Enum.PartType.Cylinder }
	for key, value in extra or {} do
		out[key] = value
	end
	return out
end

-- A thin bar from one point to another.
function Build.bar(add, name, from, to, thickness, color, material)
	local length = (to - from).Magnitude
	return add(
		name,
		Vector3.new(thickness, thickness, length),
		CFrame.lookAt(from, to) * CFrame.new(0, 0, -length / 2),
		color,
		material
	)
end

-- Text painted on one face of a part.
function Build.sign(part, face, text, textColor, background, pixelsPerStud, font)
	local gui = Build.make("SurfaceGui", {
		Name = "Sign",
		Face = face,
		SizingMode = Enum.SurfaceGuiSizingMode.PixelsPerStud,
		PixelsPerStud = pixelsPerStud or 40,
		LightInfluence = 1,
	}, part)
	return Build.make("TextLabel", {
		Name = "Label",
		Size = UDim2.fromScale(1, 1),
		BackgroundColor3 = background or Color3.new(1, 1, 1),
		BackgroundTransparency = if background then 0 else 1,
		BorderSizePixel = 0,
		Font = font or Enum.Font.Oswald,
		Text = text,
		TextColor3 = textColor,
		TextScaled = true,
	}, gui)
end

function Build.prompt(parent, name, objectText, actionText, key, hold, distance)
	return Build.make("ProximityPrompt", {
		Name = name,
		ObjectText = objectText,
		ActionText = actionText,
		KeyboardKeyCode = key,
		GamepadKeyCode = if key == Enum.KeyCode.F then Enum.KeyCode.ButtonY else Enum.KeyCode.ButtonX,
		HoldDuration = hold,
		MaxActivationDistance = distance,
		RequiresLineOfSight = false,
	}, parent)
end

return Build
