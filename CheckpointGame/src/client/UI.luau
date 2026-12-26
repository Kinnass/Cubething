-- Look and feel, plus helpers for building interface elements.
local Workspace = game:GetService("Workspace")

local UI = {}

local rgb = Color3.fromRGB
UI.Colors = {
	Panel = rgb(28, 33, 38),
	PanelLight = rgb(42, 49, 56),
	Text = rgb(238, 236, 228),
	Muted = rgb(158, 166, 172),
	Amber = rgb(232, 172, 62),
	Good = rgb(74, 146, 90),
	Bad = rgb(184, 62, 52),
	Info = rgb(62, 104, 150),
	Paper = rgb(240, 232, 212),
	Ink = rgb(46, 42, 38),
	InkMuted = rgb(122, 112, 98),
}

function UI.new(className, props, children)
	local instance = Instance.new(className)
	for key, value in props do
		if key ~= "Parent" then
			instance[key] = value
		end
	end
	for _, child in children or {} do
		child.Parent = instance
	end
	instance.Parent = props.Parent
	return instance
end

function UI.corner(radius)
	return UI.new("UICorner", { CornerRadius = UDim.new(0, radius) })
end

function UI.stroke(color, thickness)
	return UI.new("UIStroke", { Color = color, Thickness = thickness or 1, ApplyStrokeMode = Enum.ApplyStrokeMode.Border })
end

function UI.padding(x, y)
	return UI.new("UIPadding", {
		PaddingLeft = UDim.new(0, x),
		PaddingRight = UDim.new(0, x),
		PaddingTop = UDim.new(0, y or x),
		PaddingBottom = UDim.new(0, y or x),
	})
end

function UI.list(gap, horizontal, align)
	return UI.new("UIListLayout", {
		Padding = UDim.new(0, gap),
		FillDirection = if horizontal then Enum.FillDirection.Horizontal else Enum.FillDirection.Vertical,
		SortOrder = Enum.SortOrder.LayoutOrder,
		HorizontalAlignment = align or Enum.HorizontalAlignment.Left,
		VerticalAlignment = if horizontal then Enum.VerticalAlignment.Center else Enum.VerticalAlignment.Top,
	})
end

function UI.frame(props, children)
	props.BorderSizePixel = 0
	return UI.new("Frame", props, children)
end

function UI.text(props, children)
	props.BackgroundTransparency = props.BackgroundTransparency or 1
	props.BorderSizePixel = 0
	props.Font = props.Font or Enum.Font.GothamMedium
	props.TextColor3 = props.TextColor3 or UI.Colors.Text
	props.TextSize = props.TextSize or 16
	props.TextXAlignment = props.TextXAlignment or Enum.TextXAlignment.Left
	return UI.new("TextLabel", props, children)
end

function UI.button(props, onClick)
	props.BorderSizePixel = 0
	props.Font = props.Font or Enum.Font.GothamBold
	props.TextColor3 = props.TextColor3 or Color3.new(1, 1, 1)
	props.TextSize = props.TextSize or 18
	local button = UI.new("TextButton", props, { UI.corner(8) })
	button.Activated:Connect(onClick)
	return button
end

-- Everything is laid out for 1280x720, then scaled to fit the real screen.
function UI.autoScale(target)
	local scale = UI.new("UIScale", { Parent = target })
	local camera = Workspace.CurrentCamera
	local function update()
		local size = camera.ViewportSize
		scale.Scale = math.clamp(math.min(size.X / 1280, size.Y / 720), 0.5, 1.5)
	end
	camera:GetPropertyChangedSignal("ViewportSize"):Connect(update)
	update()
	return target
end

return UI
