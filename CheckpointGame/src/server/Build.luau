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

function Build.part(parent, name, size, cframe, color, material, extra)
	local part = Instance.new("Part")
	part.Name = name
	part.Anchored = true
	part.Size = size
	part.CFrame = cframe
	part.Color = color
	part.Material = material or Enum.Material.SmoothPlastic
	part.TopSurface = Enum.SurfaceType.Smooth
	part.BottomSurface = Enum.SurfaceType.Smooth
	if extra then
		for key, value in extra do
			part[key] = value
		end
	end
	part.Parent = parent
	return part
end

-- Text painted on one face of a part.
function Build.sign(part, face, text, textColor, background, pixelsPerStud)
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
		Font = Enum.Font.GothamBold,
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
