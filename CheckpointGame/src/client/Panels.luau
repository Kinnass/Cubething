-- Keeps track of the pop-up panels, so only one is open at a time.
local UI = require(script.Parent.UI)

local Panels = {}

local panels = {}
local current

function Panels.close()
	if current then
		panels[current].Visible = false
		current = nil
	end
end

function Panels.open(name)
	if current ~= name then
		Panels.close()
		panels[name].Visible = true
		current = name
	end
end

function Panels.toggle(name)
	if current == name then
		Panels.close()
	else
		Panels.open(name)
	end
end

function Panels.isOpen(name)
	return current == name
end

-- Builds the frame, title and close button. Content goes in the returned body.
function Panels.create(gui, name, title, size, position, anchor)
	local frame = UI.frame({
		Name = name,
		Parent = gui,
		Size = UDim2.fromOffset(size.X, size.Y),
		Position = position,
		AnchorPoint = anchor,
		BackgroundColor3 = UI.Colors.Panel,
		BackgroundTransparency = 0.04,
		Visible = false,
	}, { UI.corner(14), UI.stroke(UI.Colors.PanelLight, 2) })
	UI.autoScale(frame)

	local heading = UI.text({
		Name = "Heading",
		Parent = frame,
		Position = UDim2.fromOffset(20, 10),
		Size = UDim2.new(1, -80, 0, 30),
		Font = Enum.Font.GothamBold,
		TextSize = 20,
		TextColor3 = UI.Colors.Amber,
		Text = title,
	})
	UI.button({
		Name = "Close",
		Parent = frame,
		AnchorPoint = Vector2.new(1, 0),
		Position = UDim2.new(1, -10, 0, 8),
		Size = UDim2.fromOffset(36, 34),
		BackgroundColor3 = UI.Colors.PanelLight,
		Text = "X",
	}, Panels.close)

	local body = UI.frame({
		Name = "Body",
		Parent = frame,
		Position = UDim2.fromOffset(20, 50),
		Size = UDim2.new(1, -40, 1, -66),
		BackgroundTransparency = 1,
	})
	panels[name] = frame
	return body, heading
end

return Panels
