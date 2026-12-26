-- Turns a decision into pay, a mistake or neither. Pure logic.
local Config = require(script.Parent.Config)
local Rules = require(script.Parent.Rules)

local Scoring = {}

local function result(verdict, pay, title, detail)
	return { verdict = verdict, pay = pay, title = title, detail = detail }
end

local function speedBonus(seconds)
	local left = math.clamp(1 - seconds / Config.Pay.SpeedBonusSeconds, 0, 1)
	return math.floor(Config.Pay.SpeedBonus * left)
end

local function describeContraband(contraband)
	local names = {}
	for _, item in contraband do
		table.insert(names, item.name)
	end
	table.sort(names)
	return table.concat(names, ", ")
end

local function bounty(found)
	local total = 0
	for _, item in found do
		total += item.bounty
	end
	return total
end

-- decision: "Approve" | "Deny" | "Arrest" | "Caught" | "Escaped"
-- found: spot id -> contraband entry, for what the players actually uncovered
-- verdict: "Correct" | "Mistake" | "Neutral"
function Scoring.resolve(decision, traveler, found, seconds)
	local Pay = Config.Pay
	local smuggler = next(traveler.contraband) ~= nil
	local evidence = next(found) ~= nil
	local fault = traveler.faults[1]
	local faultText = if fault then Rules.kind(fault).fault else nil

	if decision == "Arrest" then
		return result("Correct", Pay.Arrest + bounty(found) + speedBonus(seconds), "SMUGGLER ARRESTED", "Seized: " .. describeContraband(found))
	elseif decision == "Caught" then
		return result("Correct", Pay.Arrest + Pay.SpikeBonus + bounty(found), "RUNAWAY STOPPED", "Seized: " .. describeContraband(found))
	elseif decision == "Escaped" then
		return result("Mistake", Pay.Escape, "SMUGGLER ESCAPED", "Hit the spike strip sooner next time.")
	elseif decision == "Approve" then
		if smuggler then
			return result("Mistake", Pay.Mistake, "SMUGGLER GOT THROUGH", "They were hiding: " .. describeContraband(traveler.contraband))
		elseif faultText then
			return result("Mistake", Pay.Mistake, "BAD PAPERS APPROVED", faultText)
		end
		return result("Correct", Pay.Approve + speedBonus(seconds), "ENTRY APPROVED", "All in order.")
	end

	-- Deny
	if evidence then
		return result("Mistake", Pay.Mistake, "SMUGGLER LET GO", "You found contraband. That calls for an arrest.")
	elseif faultText then
		return result("Correct", Pay.Deny + speedBonus(seconds), "ENTRY DENIED", faultText)
	elseif smuggler then
		return result("Neutral", 0, "TURNED AWAY", "The papers were fine, but the car wasn't clean. Search it next time.")
	end
	return result("Mistake", Pay.Mistake, "WRONGLY DENIED", "Everything was in order.")
end

return Scoring
