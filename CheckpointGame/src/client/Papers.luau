-- The document folder: papers on the left, rulebook and calendar on the right.
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Panels = require(script.Parent.Panels)
local UI = require(script.Parent.UI)
local Catalog = require(ReplicatedStorage.Shared.Catalog)
local Rules = require(ReplicatedStorage.Shared.Rules)

local Papers = {}

local desk, calendar, hint
local stamps = {}
local shownDocs

local INK, FADED = UI.Colors.Ink, UI.Colors.InkMuted

local function lighter(color, amount)
	return color:Lerp(Color3.new(1, 1, 1), amount)
end

-- One labelled box on a document.
local function field(label, value, x, y, width, tint)
	return UI.frame({
		Position = UDim2.fromOffset(x, y),
		Size = UDim2.fromOffset(width, 42),
		BackgroundColor3 = tint,
	}, {
		UI.corner(3),
		UI.text({ Position = UDim2.fromOffset(7, 2), Size = UDim2.new(1, -10, 0, 13), Text = label, TextSize = 11, Font = Enum.Font.Oswald, TextColor3 = FADED }),
		UI.text({ Position = UDim2.fromOffset(7, 15), Size = UDim2.new(1, -10, 0, 25), Text = value, TextSize = 20, Font = Enum.Font.SpecialElite, TextColor3 = INK }),
	})
end

-- A sheet of paper with a soft shadow, lying slightly crooked.
local function sheet(name, title, x, y, width, height, rotation, color, children)
	UI.frame({
		Name = name .. "Shadow",
		Parent = desk,
		Position = UDim2.fromOffset(x + 5, y + 7),
		Size = UDim2.fromOffset(width, height),
		Rotation = rotation,
		BackgroundColor3 = Color3.new(0, 0, 0),
		BackgroundTransparency = 0.62,
	}, { UI.corner(5) })
	local paper = UI.frame({
		Name = name,
		Parent = desk,
		Position = UDim2.fromOffset(x, y),
		Size = UDim2.fromOffset(width, height),
		Rotation = rotation,
		BackgroundColor3 = color,
		ZIndex = 2,
	}, {
		UI.corner(5),
		UI.stroke(color:Lerp(Color3.new(0, 0, 0), 0.35), 1.5),
		UI.new("UIGradient", {
			Rotation = 65,
			Color = ColorSequence.new(Color3.new(1, 1, 1), Color3.fromRGB(214, 206, 190)),
		}),
		UI.text({
			Position = UDim2.fromOffset(0, 9),
			Size = UDim2.new(1, 0, 0, 26),
			Text = title,
			TextSize = 23,
			Font = Enum.Font.Oswald,
			TextColor3 = INK,
			TextXAlignment = Enum.TextXAlignment.Center,
		}),
	})
	for _, child in children do
		child.Parent = paper
	end
	return paper
end

-- A little portrait drawn from the same look as the driver in the car.
local function portrait(look, x, y)
	local skin, hair, coat = Catalog.Skins[look.skin], Catalog.Hair[look.hair], Catalog.Coats[look.coat]
	local dark = Color3.fromRGB(38, 32, 30)
	local layer = 0
	local function shape(px, py, width, height, color, radius)
		layer += 1
		return UI.frame({
			Position = UDim2.fromOffset(px, py),
			Size = UDim2.fromOffset(width, height),
			BackgroundColor3 = color,
			ZIndex = layer,
		}, { UI.corner(radius or 0) })
	end
	local shapes = {
		shape(16, 100, 78, 40, coat, 14),
		shape(46, 86, 18, 22, skin:Lerp(dark, 0.18), 3),
		shape(26, 22, 58, 60, hair, 20),
		shape(30, 32, 50, 62, skin, 18),
		shape(28, 20, 54, 20, hair, 10),
		shape(39, 52, 9, 3, hair),
		shape(62, 52, 9, 3, hair),
		shape(41, 58, 6, 5, dark, 2),
		shape(64, 58, 6, 5, dark, 2),
		shape(53, 60, 5, 13, skin:Lerp(dark, 0.2), 2),
	}
	if look.beard then
		table.insert(shapes, shape(32, 74, 46, 22, hair, 11))
	end
	table.insert(shapes, shape(47, 79, 17, 3, Color3.fromRGB(126, 66, 58), 1))
	if look.glasses then
		for _, px in { 35, 58 } do
			local lens = shape(px, 53, 18, 14, Color3.fromRGB(200, 214, 220), 4)
			lens.BackgroundTransparency = 0.6
			UI.stroke(dark, 2).Parent = lens
			table.insert(shapes, lens)
		end
	end
	return UI.frame({
		Name = "Photo",
		Position = UDim2.fromOffset(x, y),
		Size = UDim2.fromOffset(110, 136),
		BackgroundColor3 = Color3.fromRGB(206, 196, 174),
		ClipsDescendants = true,
	}, { UI.stroke(lighter(INK, 0.4), 2), table.unpack(shapes) })
end

local function countryStamp(name, x, y)
	local country = Catalog.country(name)
	return UI.frame({
		Name = "Stamp",
		Position = UDim2.fromOffset(x, y),
		Size = UDim2.fromOffset(96, 74),
		Rotation = -9,
		BackgroundTransparency = 1,
	}, {
		UI.corner(4),
		UI.stroke(country.color, 3),
		UI.text({ Size = UDim2.new(1, 0, 0, 44), Text = country.symbol, TextSize = 36, Font = Enum.Font.GothamBold, TextColor3 = country.color, TextXAlignment = Enum.TextXAlignment.Center }),
		UI.text({ Position = UDim2.fromOffset(0, 46), Size = UDim2.new(1, 0, 0, 22), Text = string.upper(name), TextSize = 14, Font = Enum.Font.Oswald, TextColor3 = country.color, TextXAlignment = Enum.TextXAlignment.Center }),
	})
end

local function layOut(docs)
	desk:ClearAllChildren()
	local passport, permit, manifest = docs.passport, docs.permit, docs.manifest

	local pink, blue, cream = Color3.fromRGB(222, 180, 166), Color3.fromRGB(142, 178, 184), Color3.fromRGB(224, 216, 194)

	local page = {
		portrait(passport.photo, 20, 46),
		field("NAME", passport.name, 146, 44, 216, lighter(cream, 0.35)),
		field("COUNTRY", passport.nationality, 146, 92, 216, lighter(cream, 0.35)),
		field("EXPIRES", Rules.formatDate(passport.expires), 146, 140, 216, lighter(cream, 0.35)),
		field("PASSPORT NO.", passport.number, 20, 194, 176, lighter(cream, 0.35)),
	}
	if passport.stamp then
		table.insert(page, countryStamp(passport.stamp, 250, 196))
	end
	sheet("Passport", "PASSPORT", 404, 22, 382, 290, 1.4, cream, page)

	sheet("Permit", "VEHICLE PERMIT", 24, 18, 350, 192, -1.6, blue, {
		field("REGISTERED TO", permit.owner, 16, 42, 318, lighter(blue, 0.55)),
		field("PLATE", permit.plate, 16, 90, 318, lighter(blue, 0.55)),
		field("TYPE", permit.model, 16, 138, 154, lighter(blue, 0.55)),
		field("COLOR", permit.color, 180, 138, 154, lighter(blue, 0.55)),
	})
	if manifest then
		sheet("Manifest", "CARGO LIST", 30, 232, 336, 148, 1.1, pink, {
			field("GOODS", manifest.cargo, 16, 42, 304, lighter(pink, 0.5)),
			field("TOTAL WEIGHT", manifest.weight .. " kg", 16, 90, 304, lighter(pink, 0.5)),
		})
	end
end

function Papers.create(gui, onDecide)
	local leather, cloth = Color3.fromRGB(86, 56, 40), Color3.fromRGB(122, 104, 80)
	local frame = Panels.shell(gui, "Papers", Vector2.new(1130, 560), UDim2.new(0.5, 0, 1, -22), Vector2.new(0.5, 1), leather)

	-- Stitching around the cover
	UI.frame({
		Name = "Stitching",
		Parent = frame,
		Position = UDim2.fromOffset(9, 9),
		Size = UDim2.new(1, -18, 1, -18),
		BackgroundTransparency = 1,
	}, { UI.corner(10), UI.stroke(Color3.fromRGB(176, 140, 92), 2) })

	desk = UI.frame({
		Name = "Desk",
		Parent = UI.frame({
			Name = "Cloth",
			Parent = frame,
			Position = UDim2.fromOffset(20, 20),
			Size = UDim2.fromOffset(812, 520),
			BackgroundColor3 = cloth,
		}, { UI.corner(6), UI.stroke(Color3.fromRGB(58, 38, 28), 2) }),
		Size = UDim2.fromScale(1, 1),
		BackgroundTransparency = 1,
	})
	local clothFrame = desk.Parent

	local specs = {
		{ "Approve", "APPROVE", UI.Colors.Good },
		{ "Deny", "DENY", UI.Colors.Bad },
		{ "Arrest", "ARREST", UI.Colors.Info },
	}
	for i, spec in specs do
		stamps[spec[1]] = UI.button({
			Name = spec[1],
			Parent = clothFrame,
			Position = UDim2.fromOffset(24 + (i - 1) * 258, 446),
			Size = UDim2.fromOffset(246, 56),
			BackgroundColor3 = spec[3],
			TextColor3 = Color3.fromRGB(246, 240, 224),
			Text = spec[2],
			TextSize = 27,
			Font = Enum.Font.Oswald,
			ZIndex = 5,
		}, function()
			onDecide(spec[1])
		end)
		UI.stroke(spec[3]:Lerp(Color3.new(0, 0, 0), 0.4), 2).Parent = stamps[spec[1]]
	end
	hint = UI.text({
		Name = "Hint",
		Parent = clothFrame,
		Position = UDim2.fromOffset(24, 412),
		Size = UDim2.fromOffset(764, 26),
		TextSize = 17,
		Font = Enum.Font.SpecialElite,
		TextColor3 = Color3.fromRGB(240, 228, 200),
		TextXAlignment = Enum.TextXAlignment.Center,
		ZIndex = 5,
	})

	-- The elastic strap and the right-hand flap
	UI.frame({ Name = "Strap", Parent = frame, Position = UDim2.fromOffset(846, 12), Size = UDim2.new(0, 14, 1, -24), BackgroundColor3 = Color3.fromRGB(122, 44, 40) })
	local cover = UI.button({
		Name = "Rulebook",
		Parent = frame,
		Position = UDim2.fromOffset(880, 62),
		Size = UDim2.fromOffset(222, 280),
		BackgroundColor3 = Color3.fromRGB(48, 74, 62),
		TextColor3 = Color3.fromRGB(212, 172, 88),
		Text = "",
	}, function()
		Panels.open("Rulebook")
	end)
	UI.stroke(Color3.fromRGB(30, 48, 40), 3).Parent = cover
	local gold = Color3.fromRGB(212, 172, 88)
	for _, line in { { "BORDER CONTROL", 26, 20 }, { "★", 104, 84 }, { "RULEBOOK", 222, 26 } } do
		UI.text({
			Parent = cover,
			Position = UDim2.fromOffset(0, line[2] - 14),
			Size = UDim2.new(1, 0, 0, if line[3] > 40 then 110 else 32),
			Text = line[1],
			TextSize = line[3],
			Font = if line[3] > 40 then Enum.Font.GothamBold else Enum.Font.Oswald,
			TextColor3 = gold,
			TextXAlignment = Enum.TextXAlignment.Center,
		})
	end

	local page = UI.frame({
		Name = "Calendar",
		Parent = frame,
		Position = UDim2.fromOffset(926, 366),
		Size = UDim2.fromOffset(130, 164),
		Rotation = -3,
		BackgroundColor3 = UI.Colors.Paper,
	}, { UI.corner(3), UI.stroke(Color3.fromRGB(150, 136, 110), 1.5) })
	calendar = {}
	for _, line in { { "caption", 8, 18, 13 }, { "month", 28, 26, 22 }, { "day", 54, 70, 64 }, { "year", 130, 24, 19 } } do
		calendar[line[1]] = UI.text({
			Parent = page,
			Position = UDim2.fromOffset(0, line[2]),
			Size = UDim2.new(1, 0, 0, line[3]),
			TextSize = line[4],
			Font = Enum.Font.Oswald,
			TextColor3 = if line[1] == "month" then UI.Colors.Bad else INK,
			TextXAlignment = Enum.TextXAlignment.Center,
			Text = "TODAY",
		})
	end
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
		layOut(docs)
	end

	local day, month, year = string.match(Rules.formatDate(state.rules.date), "^(%S+) (%S+) (%S+)$")
	calendar.day.Text, calendar.month.Text, calendar.year.Text = day, month, year

	for name, button in stamps do
		local usable = name ~= "Arrest" or state.evidence
		button.BackgroundTransparency = if usable then 0 else 0.6
		button.TextTransparency = if usable then 0 else 0.45
		button.AutoButtonColor = usable
	end
	stamps.Arrest.Text = if state.evidence then "ARREST" else "ARREST (NO PROOF)"
	hint.Text = if state.evidence
		then "You found contraband. Arrest the driver!"
		elseif state.day == 1 then "Compare the names and the expiry date, then go and scan the car."
		else "Compare the papers with the car, the plates and the scale."
end

return Papers
