-- Cars are moved by each client from a few attributes, so they glide smoothly
-- instead of stuttering with network updates. The server uses the same maths.
local Workspace = game:GetService("Workspace")

local Motion = {}

local easing = {
	Arrive = function(t)
		return 1 - (1 - t) * (1 - t)
	end,
	Depart = function(t)
		return t * t
	end,
}

function Motion.start(model, from, to, duration, style)
	model:SetAttribute("MoveFrom", from)
	model:SetAttribute("MoveTo", to)
	model:SetAttribute("MoveDuration", duration)
	model:SetAttribute("MoveStyle", style)
	-- Set last: clients treat a new start time as the signal to begin.
	model:SetAttribute("MoveStart", Workspace:GetServerTimeNow())
end

function Motion.sample(model, now)
	local start = model:GetAttribute("MoveStart")
	if not start then
		return nil, true
	end
	local t = math.clamp((now - start) / model:GetAttribute("MoveDuration"), 0, 1)
	local eased = easing[model:GetAttribute("MoveStyle")](t)
	return model:GetAttribute("MoveFrom"):Lerp(model:GetAttribute("MoveTo"), eased), t >= 1
end

-- Seconds until a departing car has covered `fraction` of its route.
function Motion.departSecondsTo(fraction, duration)
	return math.sqrt(fraction) * duration
end

return Motion
