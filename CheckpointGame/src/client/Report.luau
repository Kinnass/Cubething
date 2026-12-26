local Panels = require(script.Parent.Panels)
local UI = require(script.Parent.UI)

local Report = {}

local body, heading

function Report.create(gui)
	body, heading = Panels.create(gui, "Report", "SHIFT REPORT", Vector2.new(460, 380), UDim2.fromScale(0.5, 0.5), Vector2.new(0.5, 0.5))
end

function Report.show(data)
	heading.Text = "DAY " .. data.day .. " REPORT"
	body:ClearAllChildren()
	UI.list(8).Parent = body

	UI.text({
		Parent = body,
		LayoutOrder = 0,
		Size = UDim2.new(1, 0, 0, 44),
		Font = Enum.Font.GothamBold,
		TextSize = 24,
		TextXAlignment = Enum.TextXAlignment.Center,
		TextColor3 = if data.passed then UI.Colors.Good else UI.Colors.Bad,
		Text = if data.passed then "SHIFT COMPLETE" else "SUSPENDED",
	})
	local lines = {
		{ "Cars handled", tostring(data.cars) },
		{ "Correct calls", tostring(data.correct) },
		{ "Mistakes", tostring(data.mistakes) },
		{ "Team earnings", "$" .. data.earnings },
		{ "Your pay", "$" .. data.pay },
	}
	for i, line in lines do
		UI.frame({ Parent = body, LayoutOrder = i, Size = UDim2.new(1, 0, 0, 32), BackgroundColor3 = UI.Colors.PanelLight }, {
			UI.corner(6),
			UI.padding(12, 0),
			UI.text({ Size = UDim2.new(0.6, 0, 1, 0), Text = line[1], TextColor3 = UI.Colors.Muted }),
			UI.text({
				Position = UDim2.fromScale(0.6, 0),
				Size = UDim2.new(0.4, 0, 1, 0),
				Font = Enum.Font.GothamBold,
				TextXAlignment = Enum.TextXAlignment.Right,
				Text = line[2],
			}),
		})
	end
	UI.text({
		Parent = body,
		LayoutOrder = 50,
		Size = UDim2.new(1, 0, 0, 40),
		TextSize = 14,
		TextWrapped = true,
		TextXAlignment = Enum.TextXAlignment.Center,
		TextColor3 = UI.Colors.Amber,
		Text = if data.passed
			then "Next up: day " .. data.nextDay .. ". Start it at the shift board."
			else "Three mistakes means half pay. Try the day again at the shift board.",
	})
	Panels.open("Report")
end

return Report
