local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Panels = require(script.Parent.Panels)
local UI = require(script.Parent.UI)
local Catalog = require(ReplicatedStorage.Shared.Catalog)
local Rules = require(ReplicatedStorage.Shared.Rules)

local Rulebook = {}

local rulesColumn, countryColumn, heading

local function columnTitle(text)
	return UI.text({ Size = UDim2.new(1, 0, 0, 24), Text = text, TextSize = 14, Font = Enum.Font.Oswald, TextColor3 = UI.Colors.Muted, LayoutOrder = 0 })
end

function Rulebook.create(gui)
	local body
	body, heading = Panels.create(gui, "Rulebook", "RULEBOOK", Vector2.new(860, 440), UDim2.fromScale(0.5, 0.52), Vector2.new(0.5, 0.5))
	rulesColumn = UI.frame({ Name = "Rules", Parent = body, Size = UDim2.new(0, 520, 1, 0), BackgroundTransparency = 1 })
	countryColumn = UI.frame({ Name = "Countries", Parent = body, Position = UDim2.fromOffset(550, 0), Size = UDim2.new(1, -550, 1, 0), BackgroundTransparency = 1 })
end

function Rulebook.render(state, profile)
	-- Between shifts, show the rules for the player's own next day.
	local rules = state.rules or Rules.forDay(if profile then profile.day else state.day)
	heading.Text = "RULEBOOK     TODAY IS " .. Rules.formatDate(rules.date)

	rulesColumn:ClearAllChildren()
	UI.list(8).Parent = rulesColumn
	columnTitle("DENY ENTRY IF ANY RULE IS BROKEN").Parent = rulesColumn
	for i, id in rules.active do
		UI.text({
			Parent = rulesColumn,
			LayoutOrder = i,
			Size = UDim2.new(1, 0, 0, 32),
			BackgroundTransparency = 0,
			BackgroundColor3 = UI.Colors.PanelLight,
			TextSize = 15,
			Text = i .. ".  " .. Rules.kind(id).text,
		}, { UI.corner(6), UI.padding(12, 0) })
	end
	UI.text({
		Parent = rulesColumn,
		LayoutOrder = 100,
		Size = UDim2.new(1, 0, 0, 42),
		TextSize = 14,
		TextWrapped = true,
		TextColor3 = UI.Colors.Amber,
		Text = "UV glow can be plain grease. Pry it open to be sure. Found contraband? Always ARREST.",
	})

	countryColumn:ClearAllChildren()
	UI.list(8).Parent = countryColumn
	columnTitle("COUNTRIES AND STAMPS").Parent = countryColumn
	for i, country in Catalog.Countries do
		local banned = table.find(rules.banned, country.name) ~= nil
		UI.frame({
			Parent = countryColumn,
			LayoutOrder = i,
			Size = UDim2.new(1, 0, 0, 40),
			BackgroundColor3 = if banned then UI.Colors.Bad else UI.Colors.Paper,
		}, {
			UI.corner(6),
			UI.text({
				Position = UDim2.fromOffset(8, 0),
				Size = UDim2.new(0, 34, 1, 0),
				Text = country.symbol,
				TextSize = 26,
				Font = Enum.Font.GothamBold,
				TextXAlignment = Enum.TextXAlignment.Center,
				TextColor3 = if banned then Color3.new(1, 1, 1) else country.color,
			}),
			UI.text({
				Position = UDim2.fromOffset(52, 0),
				Size = UDim2.new(1, -56, 1, 0),
				Text = country.name .. (if banned then "  BANNED TODAY" else ""),
				TextSize = 15,
				Font = Enum.Font.Oswald,
				TextColor3 = if banned then Color3.new(1, 1, 1) else UI.Colors.Ink,
			}),
		})
	end
end

return Rulebook
