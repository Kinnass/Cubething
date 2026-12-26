-- The driver's documents and the three decisions.
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Panels = require(script.Parent.Panels)
local UI = require(script.Parent.UI)
local Catalog = require(ReplicatedStorage.Shared.Catalog)
local Rules = require(ReplicatedStorage.Shared.Rules)

local Papers = {}

local body, heading, cards, arrestButton, hint
local decisionButtons = {}
local shownDocs

local function field(label, value, order)
	return UI.frame({ Size = UDim2.new(1, 0, 0, 38), BackgroundTransparency = 1, LayoutOrder = order }, {
		UI.text({
			Size = UDim2.new(1, 0, 0, 14),
			Text = label,
			TextSize = 11,
			TextColor3 = UI.Colors.InkMuted,
		}),
		UI.text({
			Position = UDim2.fromOffset(0, 14),
			Size = UDim2.new(1, 0, 0, 22),
			Text = value,
			TextSize = 19,
			Font = Enum.Font.SpecialElite,
			TextColor3 = UI.Colors.Ink,
		}),
	})
end

local function card(title, color, fields, order, stamp)
	local rows = { UI.list(3) }
	for i, entry in fields do
		table.insert(rows, field(entry[1], entry[2], i))
	end
	local children = {
		UI.corner(8),
		UI.text({
			Size = UDim2.new(1, 0, 0, 32),
			BackgroundTransparency = 0,
			BackgroundColor3 = color,
			Font = Enum.Font.GothamBold,
			TextSize = 15,
			TextXAlignment = Enum.TextXAlignment.Center,
			Text = title,
		}, { UI.corner(8) }),
		UI.frame({
			Position = UDim2.fromOffset(16, 40),
			Size = UDim2.new(1, -32, 1, -46),
			BackgroundTransparency = 1,
		}, rows),
	}
	if stamp then
		local country = Catalog.country(stamp)
		table.insert(
			children,
			UI.text({
				Name = "Stamp",
				AnchorPoint = Vector2.new(1, 1),
				Position = UDim2.new(1, -14, 1, -12),
				Size = UDim2.fromOffset(62, 62),
				Rotation = -12,
				Font = Enum.Font.GothamBold,
				TextSize = 38,
				TextXAlignment = Enum.TextXAlignment.Center,
				TextColor3 = country.color,
				Text = country.symbol,
			}, { UI.corner(31), UI.stroke(country.color, 3) })
		)
	end
	return UI.frame({
		Size = UDim2.new(0, 270, 1, 0),
		BackgroundColor3 = UI.Colors.Paper,
		LayoutOrder = order,
	}, children)
end

function Papers.create(gui, onDecide)
	body, heading = Panels.create(gui, "Papers", "PAPERS", Vector2.new(890, 370), UDim2.new(0.5, 0, 1, -14), Vector2.new(0.5, 1))
	cards = UI.frame({ Name = "Cards", Parent = body, Size = UDim2.new(1, 0, 0, 226), BackgroundTransparency = 1 })

	local specs = {
		{ "Approve", "APPROVE", UI.Colors.Good },
		{ "Deny", "DENY", UI.Colors.Bad },
		{ "Arrest", "ARREST", UI.Colors.Info },
	}
	for i, spec in specs do
		decisionButtons[spec[1]] = UI.button({
			Name = spec[1],
			Parent = body,
			Position = UDim2.fromOffset((i - 1) * 290, 240),
			Size = UDim2.fromOffset(270, 46),
			BackgroundColor3 = spec[3],
			Text = spec[2],
			TextSize = 20,
		}, function()
			onDecide(spec[1])
		end)
	end
	arrestButton = decisionButtons.Arrest
	hint = UI.text({
		Name = "Hint",
		Parent = body,
		Position = UDim2.fromOffset(0, 288),
		Size = UDim2.new(1, 0, 0, 18),
		TextSize = 13,
		TextColor3 = UI.Colors.Muted,
		TextXAlignment = Enum.TextXAlignment.Center,
	})
end

function Papers.render(state)
	local docs = state.docs
	if not docs or state.phase ~= "Inspecting" then
		if Panels.isOpen("Papers") then
			Panels.close()
		end
		return
	end

	-- Every update sends a fresh copy, so compare by car rather than by table.
	local key = state.day .. ":" .. state.index .. ":" .. docs.passport.number
	if shownDocs ~= key then
		shownDocs = key
		cards:ClearAllChildren()
		UI.list(20, true).Parent = cards

		local passport, permit, manifest = docs.passport, docs.permit, docs.manifest
		card("PASSPORT", Color3.fromRGB(112, 44, 48), {
			{ "NAME", passport.name },
			{ "COUNTRY", passport.nationality },
			{ "NUMBER", passport.number },
			{ "EXPIRES", Rules.formatDate(passport.expires) },
		}, 1, passport.stamp).Parent = cards
		card("VEHICLE PERMIT", Color3.fromRGB(46, 78, 66), {
			{ "OWNER", permit.owner },
			{ "VEHICLE", permit.model },
			{ "COLOR", permit.color },
			{ "PLATE", permit.plate },
		}, 2).Parent = cards
		if manifest then
			card("CARGO MANIFEST", Color3.fromRGB(74, 70, 104), {
				{ "CARGO", manifest.cargo },
				{ "TOTAL WEIGHT", manifest.weight .. " kg" },
			}, 3).Parent = cards
		end
	end

	heading.Text = "PAPERS     TODAY IS " .. Rules.formatDate(state.rules.date)
	for name, button in decisionButtons do
		local usable = name ~= "Arrest" or state.evidence
		button.BackgroundTransparency = if usable then 0 else 0.65
		button.TextTransparency = if usable then 0 else 0.5
		button.AutoButtonColor = usable
	end
	arrestButton.Text = if state.evidence then "ARREST" else "ARREST (NO PROOF)"
	hint.Text = if state.evidence
		then "You found contraband. Arrest the driver!"
		elseif state.day == 1 then "Compare the names and the expiry date, then UV scan the car."
		else "Compare the papers with the car, the plate and the scale board."
end

return Papers
