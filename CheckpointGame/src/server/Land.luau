-- Shapes the mountain pass out of smooth terrain.
-- The road runs along X through a flat valley and leaves through a tunnel at each end.
local Workspace = game:GetService("Workspace")

local Land = {}

Land.TunnelX = 250
Land.TunnelDepth = 48

local CELL = 4
local CHUNK = 16 -- cells per side
local EDGE_X, EDGE_Z = 336, 304
local FLOOR = -8

local Material = Enum.Material

local function smooth(t)
	t = math.clamp(t, 0, 1)
	return t * t * (3 - 2 * t)
end

function Land.heightAt(x, z)
	local ax, az = math.abs(x), math.abs(z)
	local wide = math.noise(x / 95, z / 95, 3.7)
	local medium = math.noise(x / 31, z / 31, 8.1)
	local fine = math.noise(x / 12, z / 12, 1.3)

	-- The valley is wide around the checkpoint and tight further along.
	local halfWidth = 62 - 36 * smooth((ax - 80) / 90)
	local beyond = math.max(0, az - halfWidth - medium * 6)
	local height = beyond * 0.16 + (medium * 5 + fine * 1.5) * math.min(1, beyond / 25)

	local mountain = math.max(0, az - (128 + wide * 45))
	height += mountain * (1.05 + wide * 0.7) + (medium * 14 + fine * 5) * math.min(1, mountain / 30)

	-- Ridges at both ends, with the tunnels running through them.
	if ax > Land.TunnelX + 2 then
		height = math.max(height, 27 + (ax - Land.TunnelX - 2) * 1.5 + medium * 9 + fine * 4)
	elseif az > 16 then
		height = math.max(height, 27 * smooth((ax - 205) / 47) * math.min(1, (az - 16) / 12))
	end
	return math.max(0, height)
end

local function insideTunnel(x, y, z)
	local ax = math.abs(x)
	return ax > Land.TunnelX and ax < Land.TunnelX + Land.TunnelDepth and math.abs(z) < 16 and y < 20
end

local function surfaceMaterial(x, z, height, steepness)
	local patch = math.noise(x / 17, z / 17, 5.5)
	if steepness > 1.15 then
		return Material.Rock
	elseif height > 92 + patch * 22 then
		return Material.Snow
	elseif math.abs(z) < 16 or (math.abs(x - 43) < 12 and math.abs(z - 38) < 10) or (math.abs(x + 30) < 18 and math.abs(z - 34) < 11) then
		-- Bare earth beside the road and under buildings, so no grass grows through floors.
		return Material.Ground
	elseif z > 0 and z < 58 and math.abs(x) < 54 then
		-- The trampled yard around the checkpoint.
		local worn = patch + (1 - math.abs(x) / 54) * 0.55 - math.max(0, z - 42) / 26
		return if worn > 0.34 then Material.Ground elseif worn > 0.24 then Material.Mud else Material.Grass
	elseif patch > 0.32 then
		return Material.LeafyGrass
	end
	return Material.Grass
end

function Land.generate()
	local terrain = Workspace.Terrain
	terrain:SetMaterialColor(Material.Grass, Color3.fromRGB(92, 106, 58))
	terrain:SetMaterialColor(Material.LeafyGrass, Color3.fromRGB(84, 92, 50))
	terrain:SetMaterialColor(Material.Ground, Color3.fromRGB(112, 98, 80))
	terrain:SetMaterialColor(Material.Mud, Color3.fromRGB(88, 74, 58))
	terrain:SetMaterialColor(Material.Rock, Color3.fromRGB(122, 122, 118))
	terrain:SetMaterialColor(Material.Snow, Color3.fromRGB(232, 238, 244))

	local size = CHUNK * CELL
	for baseX = -EDGE_X, EDGE_X - 1, size do
		for baseZ = -EDGE_Z, EDGE_Z - 1, size do
			local columns, highest = {}, 0
			for i = 1, CHUNK do
				columns[i] = {}
				for k = 1, CHUNK do
					local x, z = baseX + (i - 0.5) * CELL, baseZ + (k - 0.5) * CELL
					local height = Land.heightAt(x, z)
					if math.abs(z) < 12 and math.abs(x) < Land.TunnelX + Land.TunnelDepth then
						height = -0.7 -- a shallow bed that the road surface sits in
					end
					local slope = math.max(
						math.abs(Land.heightAt(x + CELL, z) - height),
						math.abs(Land.heightAt(x, z + CELL) - height)
					) / CELL
					columns[i][k] = { x = x, z = z, height = height, material = surfaceMaterial(x, z, height, slope) }
					highest = math.max(highest, height)
				end
			end

			local layers = math.ceil((highest - FLOOR) / CELL) + 1
			local materials, occupancy = table.create(CHUNK), table.create(CHUNK)
			for i = 1, CHUNK do
				materials[i], occupancy[i] = table.create(layers), table.create(layers)
				for j = 1, layers do
					local bottom = FLOOR + (j - 1) * CELL
					local materialRow, occupancyRow = table.create(CHUNK), table.create(CHUNK)
					for k = 1, CHUNK do
						local column = columns[i][k]
						local fill = math.clamp((column.height - bottom) / CELL, 0, 1)
						if fill > 0 and insideTunnel(column.x, bottom + CELL / 2, column.z) and bottom >= 0 then
							fill = 0
						end
						occupancyRow[k] = fill
						materialRow[k] = if fill > 0 then column.material else Material.Air
					end
					materials[i][j], occupancy[i][j] = materialRow, occupancyRow
				end
			end
			terrain:WriteVoxels(
				Region3.new(
					Vector3.new(baseX, FLOOR, baseZ),
					Vector3.new(baseX + size, FLOOR + layers * CELL, baseZ + size)
				),
				CELL,
				materials,
				occupancy
			)
		end
	end
end

return Land
