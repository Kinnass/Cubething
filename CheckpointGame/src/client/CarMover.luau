-- Animates cars locally, every frame, from the attributes the server sets.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local Workspace = game:GetService("Workspace")

local Motion = require(ReplicatedStorage.Shared.Motion)

local CarMover = {}

local tracks = {} -- model -> { start, parts, offsets, done }

local function begin(model, start)
	local root = model.PrimaryPart
	local parts, offsets = {}, {}
	for _, child in model:GetChildren() do
		if child:IsA("BasePart") then
			table.insert(parts, child)
			table.insert(offsets, root.CFrame:ToObjectSpace(child.CFrame))
		end
	end
	return { start = start, parts = parts, offsets = offsets, done = false }
end

local function ready(model)
	if not model.PrimaryPart then
		return false
	end
	local count = 0
	for _, child in model:GetChildren() do
		if child:IsA("BasePart") then
			count += 1
		end
	end
	return count >= (model:GetAttribute("PartCount") or math.huge)
end

local function step(model)
	local start = model:GetAttribute("MoveStart")
	if not start then
		return
	end
	local track = tracks[model]
	if not track or track.start ~= start then
		if not ready(model) then
			return
		end
		track = begin(model, start)
		tracks[model] = track
	end
	if track.done then
		return
	end

	local at, done = Motion.sample(model, Workspace:GetServerTimeNow())
	local cframes = table.create(#track.offsets)
	for i, offset in track.offsets do
		cframes[i] = at * offset
	end
	Workspace:BulkMoveTo(track.parts, cframes, Enum.BulkMoveMode.FireCFrameChanged)
	track.done = done
end

function CarMover.start(folder)
	RunService.RenderStepped:Connect(function()
		for _, model in folder:GetChildren() do
			step(model)
		end
	end)
	folder.ChildRemoved:Connect(function(model)
		tracks[model] = nil
	end)
end

return CarMover
