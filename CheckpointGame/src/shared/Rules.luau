-- What the inspector has to check on a given day, and the check itself.
-- `findFaults` only looks at things a player can see, so every car is solvable.
local Catalog = require(script.Parent.Catalog)
local Config = require(script.Parent.Config)

local Rules = {}

local MONTHS = { "JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC" }

-- Listed in the order they unlock.
Rules.Kinds = {
	{ id = "ExpiredPassport", day = 1, text = "Passport must not be expired.", fault = "The passport was expired." },
	{ id = "NameMismatch", day = 1, text = "Names on passport and permit must match exactly.", fault = "The names didn't match." },
	{ id = "PlateMismatch", day = 2, text = "Permit plate must match the plate on the car.", fault = "The licence plate didn't match." },
	{ id = "ColorMismatch", day = 2, text = "Permit colour must match the car.", fault = "The car was the wrong colour." },
	{ id = "Overweight", day = 3, text = "Scale may differ from the manifest by 50 kg at most.", fault = "The car was far heavier than declared." },
	{ id = "WrongStamp", day = 4, text = "Passport stamp must belong to the holder's country.", fault = "The passport stamp was from another country." },
	{ id = "BannedCountry", day = 5, text = "No entry from countries banned today.", fault = "Travellers from that country are banned today." },
}

function Rules.formatDate(date)
	local dayOfYear = date % 360
	return string.format("%02d %s %d", dayOfYear % 30 + 1, MONTHS[dayOfYear // 30 + 1], date // 360)
end

function Rules.forDay(day)
	local active = {}
	for _, kind in Rules.Kinds do
		if day >= kind.day then
			table.insert(active, kind.id)
		end
	end

	local banned = {}
	if day >= 5 then
		-- Rotates through the foreign countries (index 1 is home and is never banned).
		table.insert(banned, Catalog.Countries[2 + (day - 5) % (#Catalog.Countries - 1)].name)
	end

	return {
		day = day,
		date = Config.StartDate + day,
		active = active,
		banned = banned,
		cars = math.min(Config.BaseCars + day, Config.MaxCars),
		needsManifest = day >= 3,
		needsStamp = day >= 4,
	}
end

function Rules.kind(id)
	for _, kind in Rules.Kinds do
		if kind.id == id then
			return kind
		end
	end
	return nil
end

function Rules.findFaults(docs, vehicle, rules)
	local passport, permit, manifest = docs.passport, docs.permit, docs.manifest
	local broken = {
		ExpiredPassport = passport.expires < rules.date,
		NameMismatch = passport.name ~= permit.owner,
		PlateMismatch = permit.plate ~= vehicle.plate,
		ColorMismatch = permit.color ~= vehicle.color,
		Overweight = manifest ~= nil and math.abs(vehicle.weight - manifest.weight) > Config.WeightTolerance,
		WrongStamp = passport.stamp ~= nil and passport.stamp ~= passport.nationality,
		BannedCountry = table.find(rules.banned, passport.nationality) ~= nil,
	}

	local faults = {}
	for _, id in rules.active do
		if broken[id] then
			table.insert(faults, id)
		end
	end
	return faults
end

return Rules
