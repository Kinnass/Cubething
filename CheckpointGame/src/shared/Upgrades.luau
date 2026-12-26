-- Personal equipment. Level 0 is what everyone starts with.
local Upgrades = {}

Upgrades.List = {
	{
		id = "uv",
		name = "UV Lamp",
		icon = "UV",
		prices = { 600, 2500 },
		levels = { "Scans in 0.8 s", "Scans in 0.4 s", "Scans in 0.2 s and ignores plain grease" },
	},
	{
		id = "crowbar",
		name = "Crowbar",
		icon = "CB",
		prices = { 500, 2000 },
		levels = { "Opens panels in 2 s", "Opens panels in 1.2 s", "Opens in 0.6 s and never causes damage" },
	},
	{
		id = "boots",
		name = "Running Boots",
		icon = "RB",
		prices = { 800, 3000 },
		levels = { "Normal speed", "Run 20% faster", "Run 40% faster" },
	},
}

Upgrades.ScanSeconds = { 0.8, 0.4, 0.2 }
Upgrades.PrySeconds = { 2, 1.2, 0.6 }
Upgrades.SpeedMultiplier = { 1, 1.2, 1.4 }
Upgrades.MaxLevel = 2

function Upgrades.get(id)
	for _, upgrade in Upgrades.List do
		if upgrade.id == id then
			return upgrade
		end
	end
	return nil
end

return Upgrades
