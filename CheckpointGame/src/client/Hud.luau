-- The bar at the top, the current objective, side buttons and pop-up messages.
local Panels = require(script.Parent.Panels)
local UI = require(script.Parent.UI)
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage.Shared.Config)

local Hud = {}

local stats, objective, toasts, papersButton
local toastCount = 0
local shown = {} -- ids of the messages on screen, newest first

local toastColors = { good = "Good", bad = "Bad", alarm = "Bad", info = "Info" }

function Hud.create(gui)
	local bar = UI.frame({
		Name = "Bar",
		Parent = gui,
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 8),
		Size = UDim2.fromOffset(620, 66),
		BackgroundColor3 = UI.Colors.Panel,
		BackgroundTransparency = 0.2,
	}, { UI.corner(8), UI.stroke(UI.Colors.PanelLight, 2) })
	UI.autoScale(bar)
	stats = UI.text({
		Name = "Stats",
		Parent = bar,
		Position = UDim2.fromOffset(0, 6),
		Size = UDim2.new(1, 0, 0, 26),
		Font = Enum.Font.Oswald,
		TextSize = 21,
		TextXAlignment = Enum.TextXAlignment.Center,
	})
	objective = UI.text({
		Name = "Objective",
		Parent = bar,
		Position = UDim2.fromOffset(0, 34),
		Size = UDim2.new(1, 0, 0, 26),
		Font = Enum.Font.SpecialElite,
		TextSize = 17,
		TextColor3 = UI.Colors.Amber,
		TextXAlignment = Enum.TextXAlignment.Center,
	})

	local side = UI.frame({
		Name = "Side",
		Parent = gui,
		AnchorPoint = Vector2.new(1, 0.5),
		Position = UDim2.new(1, -14, 0.4, 0),
		Size = UDim2.fromOffset(150, 120),
		BackgroundTransparency = 1,
	}, { UI.list(10) })
	UI.autoScale(side)
	papersButton = UI.button({
		Name = "PapersButton",
		Parent = side,
		LayoutOrder = 1,
		Size = UDim2.fromOffset(150, 52),
		BackgroundColor3 = UI.Colors.Amber,
		TextColor3 = UI.Colors.Panel,
		Text = "PAPERS [Q]",
		Font = Enum.Font.Oswald,
		TextSize = 21,
		Visible = false,
	}, function()
		Panels.toggle("Papers")
	end)
	UI.button({
		Name = "RulesButton",
		Parent = side,
		LayoutOrder = 2,
		Size = UDim2.fromOffset(150, 52),
		BackgroundColor3 = UI.Colors.PanelLight,
		Text = "RULES [R]",
		Font = Enum.Font.Oswald,
		TextSize = 21,
	}, function()
		Panels.toggle("Rulebook")
	end)

	toasts = UI.frame({
		Name = "Toasts",
		ZIndex = 10, -- above any open panel
		Parent = gui,
		AnchorPoint = Vector2.new(0.5, 0),
		Position = UDim2.new(0.5, 0, 0, 86),
		Size = UDim2.fromOffset(560, 240),
		BackgroundTransparency = 1,
	}, { UI.list(8, false, Enum.HorizontalAlignment.Center) })
	UI.autoScale(toasts)
end

local function objectiveFor(state)
	if state.revving or state.phase == "Fleeing" then
		return "STOP THEM! Pull the yellow SPIKES lever past the gate!"
	elseif state.phase == "Idle" then
		return "Start a shift at the board inside the cabin."
	elseif state.phase == "Arriving" then
		return "A vehicle is approaching the checkpoint."
	elseif state.phase == "Leaving" then
		return "Next vehicle coming up."
	elseif not state.docs then
		return "Go to the driver's window and take the papers."
	elseif state.evidence then
		return "Contraband found! Open PAPERS and ARREST the driver."
	end
	return "Compare the papers, UV scan the car, then decide."
end

function Hud.render(state, profile)
	local wallet = if profile then "$" .. profile.money else "..."
	if state.phase == "Idle" then
		stats.Text = "OFF DUTY     NEXT: DAY " .. (if profile then profile.day else 1) .. "     WALLET " .. wallet
	else
		stats.Text = string.format(
			"DAY %d     CAR %d/%d     SHIFT $%d     MISTAKES %d/%d",
			state.day, state.index, state.total, state.earnings, state.mistakes, Config.MaxMistakes
		)
	end
	objective.Text = objectiveFor(state)
	papersButton.Visible = state.docs ~= nil and state.phase == "Inspecting"
end

function Hud.toast(text, kind, title)
	toastCount += 1
	table.insert(shown, 1, toastCount)
	if #shown > 3 then
		local oldest = toasts:FindFirstChild("Toast" .. table.remove(shown))
		if oldest then
			oldest:Destroy()
		end
	end
	local id = toastCount
	local box = UI.frame({
		Name = "Toast" .. toastCount,
		Parent = toasts,
		LayoutOrder = -toastCount, -- newest on top
		Size = UDim2.fromOffset(560, if title then 62 else 38),
		BackgroundColor3 = UI.Colors[toastColors[kind] or "Info"],
	}, { UI.corner(10) })
	if title then
		UI.text({ Parent = box, Position = UDim2.fromOffset(0, 7), Size = UDim2.new(1, 0, 0, 24), Font = Enum.Font.Oswald, TextSize = 23, TextXAlignment = Enum.TextXAlignment.Center, Text = title })
	end
	UI.text({
		Parent = box,
		Position = UDim2.fromOffset(12, if title then 31 else 7),
		Size = UDim2.new(1, -24, 0, 24),
		TextSize = 15,
		TextXAlignment = Enum.TextXAlignment.Center,
		Text = text,
	})
	task.delay(if title then 5 else 3, function()
		box:Destroy()
		local at = table.find(shown, id)
		if at then
			table.remove(shown, at)
		end
	end)
end

return Hud
