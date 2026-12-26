-- Names, countries, vehicles and contraband.
-- Contraband is deliberately harmless: Roblox does not allow drugs in experiences.
local Catalog = {}

Catalog.Countries = {
	{ name = "Veldmark", symbol = "★", color = Color3.fromRGB(196, 148, 32) },
	{ name = "Karsovia", symbol = "◆", color = Color3.fromRGB(186, 52, 46) },
	{ name = "Tolmere", symbol = "●", color = Color3.fromRGB(44, 98, 176) },
	{ name = "Brannoch", symbol = "▲", color = Color3.fromRGB(46, 128, 74) },
	{ name = "Ulvenia", symbol = "■", color = Color3.fromRGB(118, 66, 158) },
}

Catalog.FirstNames = {
	"Anton", "Mira", "Joren", "Petra", "Lukas", "Ilse", "Tomas", "Greta", "Viktor", "Nadia",
	"Oskar", "Lena", "Emil", "Sofia", "Hugo", "Marta", "Felix", "Irina", "Bruno", "Klara",
}

Catalog.LastNames = {
	"Varga", "Holt", "Brandt", "Kessler", "Novak", "Lindqvist", "Marek", "Osterman", "Radic", "Falk",
	"Sorensen", "Petrov", "Weiss", "Dragan", "Halvorsen", "Zeman", "Kovac", "Richter", "Tesar", "Moller",
}

Catalog.Colors = {
	{ name = "Red", color = Color3.fromRGB(142, 46, 38) },
	{ name = "Blue", color = Color3.fromRGB(58, 92, 128) },
	{ name = "Green", color = Color3.fromRGB(74, 98, 66) },
	{ name = "White", color = Color3.fromRGB(212, 206, 190) },
	{ name = "Yellow", color = Color3.fromRGB(206, 150, 52) },
	{ name = "Black", color = Color3.fromRGB(44, 44, 46) },
}

Catalog.Skins = {
	Color3.fromRGB(236, 200, 168),
	Color3.fromRGB(212, 166, 130),
	Color3.fromRGB(168, 120, 86),
	Color3.fromRGB(110, 76, 56),
}

Catalog.Hair = {
	Color3.fromRGB(48, 36, 28),
	Color3.fromRGB(96, 66, 40),
	Color3.fromRGB(26, 24, 26),
	Color3.fromRGB(150, 146, 140),
	Color3.fromRGB(150, 84, 44),
}

Catalog.Coats = {
	Color3.fromRGB(84, 92, 74),
	Color3.fromRGB(92, 70, 52),
	Color3.fromRGB(70, 84, 104),
	Color3.fromRGB(112, 58, 52),
	Color3.fromRGB(96, 94, 90),
}

Catalog.Vehicles = {
	{
		model = "Sedan",
		weight = { 1100, 1500 },
		spots = {
			{ id = "Hood", label = "Hood" },
			{ id = "Trunk", label = "Trunk" },
			{ id = "LeftDoor", label = "Left door" },
			{ id = "RightDoor", label = "Right door" },
			{ id = "BackSeat", label = "Back seat" },
		},
	},
	{
		model = "Van",
		weight = { 1900, 2600 },
		spots = {
			{ id = "Hood", label = "Hood" },
			{ id = "LeftPanel", label = "Left panel" },
			{ id = "RightPanel", label = "Right panel" },
			{ id = "RearDoors", label = "Rear doors" },
			{ id = "RoofRack", label = "Roof box" },
		},
	},
	{
		model = "Truck",
		weight = { 3200, 4600 },
		spots = {
			{ id = "Hood", label = "Hood" },
			{ id = "LeftDoor", label = "Left door" },
			{ id = "RightDoor", label = "Right door" },
			{ id = "CrateA", label = "Crate" },
			{ id = "CrateB", label = "Crate" },
			{ id = "CrateC", label = "Crate" },
		},
	},
}

Catalog.Cargo = { "Potatoes", "Wool blankets", "Garden gnomes", "Canned soup", "Furniture", "Radio parts", "Winter boots", "Books" }

Catalog.Contraband = {
	{ name = "Untaxed Cheese", bounty = 40, color = Color3.fromRGB(240, 200, 80) },
	{ name = "Bootleg Fireworks", bounty = 60, color = Color3.fromRGB(230, 80, 60) },
	{ name = "Counterfeit Cash", bounty = 80, color = Color3.fromRGB(110, 180, 110) },
	{ name = "Fake Passport Stamps", bounty = 90, color = Color3.fromRGB(150, 110, 210) },
	{ name = "Rare Bird Eggs", bounty = 110, color = Color3.fromRGB(140, 200, 220) },
	{ name = "Stolen Painting", bounty = 140, color = Color3.fromRGB(190, 130, 80) },
	{ name = "Golden Statue", bounty = 180, color = Color3.fromRGB(255, 205, 60) },
}

Catalog.CalmLines = {
	"Morning, officer. Papers are all there.",
	"Long queue today, huh?",
	"Just heading home.",
	"Take your time. I brought a sandwich.",
	"Cold up here in the pass.",
}

Catalog.NervousLines = {
	"No need to look in the back. Honest!",
	"Is... is that light really necessary?",
	"I'm in a bit of a hurry, officer.",
	"That smell? What smell?",
	"Ha ha. Why would I be sweating?",
}

function Catalog.country(name)
	for _, country in Catalog.Countries do
		if country.name == name then
			return country
		end
	end
	return nil
end

function Catalog.vehicle(model)
	for _, vehicle in Catalog.Vehicles do
		if vehicle.model == model then
			return vehicle
		end
	end
	return nil
end

function Catalog.colorNamed(name)
	for _, entry in Catalog.Colors do
		if entry.name == name then
			return entry.color
		end
	end
	return nil
end

return Catalog
