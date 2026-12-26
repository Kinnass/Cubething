-- Generates one traveler: documents, vehicle and whatever they are hiding.
-- Pure logic. The result stays on the server; clients only ever get `docs`.
local Catalog = require(script.Parent.Catalog)
local Config = require(script.Parent.Config)
local Rules = require(script.Parent.Rules)

local Travelers = {}

local LETTERS = "ABCDEFGHJKLMNPRSTUVWXYZ"
local DIGITS = "0123456789"

local function pick(rng, list)
	return list[rng:NextInteger(1, #list)]
end

local function pickOther(rng, list, current)
	local choice
	repeat
		choice = pick(rng, list)
	until choice ~= current
	return choice
end

local function randomChars(rng, alphabet, count)
	local out = table.create(count)
	for i = 1, count do
		local at = rng:NextInteger(1, #alphabet)
		out[i] = string.sub(alphabet, at, at)
	end
	return table.concat(out)
end

-- Changes exactly one letter or digit, keeping letters as letters and digits as digits.
local function mutateOneCharacter(rng, text)
	local positions = {}
	for i = 1, #text do
		if string.match(string.sub(text, i, i), "%w") then
			table.insert(positions, i)
		end
	end
	local at = pick(rng, positions)
	local old = string.sub(text, at, at)
	local alphabet = if string.match(old, "%d") then DIGITS else LETTERS
	local new
	repeat
		new = randomChars(rng, alphabet, 1)
	until new ~= string.upper(old)
	if string.match(old, "%l") then
		new = string.lower(new)
	end
	return string.sub(text, 1, at - 1) .. new .. string.sub(text, at + 1)
end

local function colorNames()
	local names = {}
	for _, entry in Catalog.Colors do
		table.insert(names, entry.name)
	end
	return names
end

local function countryNames()
	local names = {}
	for _, entry in Catalog.Countries do
		table.insert(names, entry.name)
	end
	return names
end

-- The first three cars on day one teach the three outcomes, in order.
local function chooseRole(rng, rules, index)
	if rules.day == 1 and index <= 3 then
		return ({ "Clean", "Paperwork", "Smuggler" })[index]
	end
	local roll = rng:NextNumber()
	if roll < 0.38 then
		return "Clean"
	elseif roll < 0.68 then
		return "Paperwork"
	end
	return "Smuggler"
end

local applyFault = {
	ExpiredPassport = function(rng, t, rules)
		t.docs.passport.expires = rules.date - rng:NextInteger(1, 400)
	end,
	NameMismatch = function(rng, t, rules)
		local passport = t.docs.passport
		if rules.day <= 2 then
			local first, last = string.match(passport.name, "^(%S+) (%S+)$")
			t.docs.permit.owner = first .. " " .. pickOther(rng, Catalog.LastNames, last)
		else
			t.docs.permit.owner = mutateOneCharacter(rng, passport.name)
		end
	end,
	PlateMismatch = function(rng, t)
		t.docs.permit.plate = mutateOneCharacter(rng, t.vehicle.plate)
	end,
	ColorMismatch = function(rng, t)
		t.docs.permit.color = pickOther(rng, colorNames(), t.vehicle.color)
	end,
	Overweight = function(rng, t)
		t.vehicle.weight = t.docs.manifest.weight + rng:NextInteger(15, 45) * 10
	end,
	WrongStamp = function(rng, t)
		t.docs.passport.stamp = pickOther(rng, countryNames(), t.docs.passport.nationality)
	end,
	BannedCountry = function(rng, t, rules)
		local passport = t.docs.passport
		passport.nationality = pick(rng, rules.banned)
		if passport.stamp then
			passport.stamp = passport.nationality
		end
	end,
}

function Travelers.generate(rng, rules, index)
	local role = chooseRole(rng, rules, index)
	local spec = pick(rng, Catalog.Vehicles)
	local name = pick(rng, Catalog.FirstNames) .. " " .. pick(rng, Catalog.LastNames)

	local nationality
	repeat
		nationality = pick(rng, Catalog.Countries).name
	until not table.find(rules.banned, nationality)

	local vehicle = {
		model = spec.model,
		color = pick(rng, Catalog.Colors).name,
		plate = randomChars(rng, LETTERS, 2) .. "-" .. randomChars(rng, DIGITS, 4),
		weight = rng:NextInteger(spec.weight[1] // 10, spec.weight[2] // 10) * 10,
	}

	-- The same face is used for the driver and the passport photo.
	local look = {
		skin = rng:NextInteger(1, #Catalog.Skins),
		hair = rng:NextInteger(1, #Catalog.Hair),
		coat = rng:NextInteger(1, #Catalog.Coats),
		beard = rng:NextNumber() < 0.35,
		glasses = rng:NextNumber() < 0.3,
		hat = rng:NextNumber() < 0.4,
	}

	local traveler = {
		role = role,
		look = look,
		vehicle = vehicle,
		docs = {
			passport = {
				name = name,
				nationality = nationality,
				number = randomChars(rng, DIGITS, 7),
				photo = look,
				expires = rules.date + rng:NextInteger(5, 900),
				stamp = if rules.needsStamp then nationality else nil,
			},
			permit = {
				owner = name,
				model = vehicle.model,
				plate = vehicle.plate,
				color = vehicle.color,
			},
			manifest = if rules.needsManifest
				then {
					cargo = pick(rng, Catalog.Cargo),
					weight = vehicle.weight - rng:NextInteger(-3, 3) * 10,
				}
				else nil,
		},
		contraband = {}, -- spot id -> contraband entry
		dirty = {}, -- spot id -> true: innocent grease that still glows under UV
		flees = false,
		line = "",
	}

	if role == "Paperwork" or (role == "Smuggler" and rules.day > 1 and rng:NextNumber() < 0.3) then
		applyFault[pick(rng, rules.active)](rng, traveler, rules)
	end

	if role == "Smuggler" then
		local most = if rules.day >= 6 then 3 elseif rules.day >= 3 then 2 else 1
		for _ = 1, rng:NextInteger(1, most) do
			local tier = math.min(#Catalog.Contraband, 3 + rules.day)
			traveler.contraband[pick(rng, spec.spots).id] = Catalog.Contraband[rng:NextInteger(1, tier)]
		end
		traveler.flees = rules.day >= 2 and rng:NextNumber() < 0.4
	end

	for _, spot in spec.spots do
		if not traveler.contraband[spot.id] and rng:NextNumber() < 0.12 then
			traveler.dirty[spot.id] = true
		end
	end

	-- Nerves are a hint, never proof.
	local nervousChance = if role == "Smuggler" then 0.75 else 0.15
	traveler.line = pick(rng, if rng:NextNumber() < nervousChance then Catalog.NervousLines else Catalog.CalmLines)

	-- The checker, not the generator, has the final word on what is wrong.
	traveler.faults = Rules.findFaults(traveler.docs, vehicle, rules)
	return traveler
end

return Travelers
