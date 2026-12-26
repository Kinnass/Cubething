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

function Panels.anyOpen()
	return current ~= nil
end

-- An empty panel with a close button.
function Panels.shell(gui, name, size, position, anchor, color)
	local frame = UI.frame({
		Name = name,
		Parent = gui,
		Size = UDim2.fromOffset(size.X, size.Y),
		Position = position,
		AnchorPoint = anchor,
		BackgroundColor3 = color,
		Visible = false,
		ZIndex = 2,
	}, { UI.corner(14), UI.stroke(color:Lerp(Color3.new(0, 0, 0), 0.4), 3) })
	UI.autoScale(frame)
	UI.button({
		Name = "Close",
		Parent = frame,
		AnchorPoint = Vector2.new(1, 0),
		Position = UDim2.new(1, -16, 0, 14),
		Size = UDim2.fromOffset(38, 36),
		BackgroundColor3 = UI.Colors.PanelLight,
		Text = "X",
		ZIndex = 10,
		-- First person locks the mouse. A visible Modal button sets it free again.
		Modal = true,
	}, Panels.close)
	panels[name] = frame
	return frame
end

-- A panel with a title. Content goes in the returned body.
function Panels.create(gui, name, title, size, position, anchor)
	local frame = Panels.shell(gui, name, size, position, anchor, UI.Colors.Panel)

	local heading = UI.text({
		Name = "Heading",
		Parent = frame,
		Position = UDim2.fromOffset(20, 10),
		Size = UDim2.new(1, -80, 0, 30),
		Font = Enum.Font.Oswald,
		TextSize = 25,
		TextColor3 = UI.Colors.Amber,
		Text = title,
	})
	local body = UI.frame({
		Name = "Body",
		Parent = frame,
		Position = UDim2.fromOffset(20, 50),
		Size = UDim2.new(1, -40, 1, -66),
		BackgroundTransparency = 1,
	})
	return body, heading
end

return Panels
