-- Every number worth tuning lives here.
local Config = {}

Config.Title = "Anything to Declare?"
Config.HomeCountry = "Veldmark"
Config.CheckpointName = "GRIMHOLT PASS"

-- In-game calendar: 12 months of 30 days, counted in days.
Config.StartDate = 1987 * 360 + 2 * 30 + 3

Config.MaxMistakes = 3
Config.BaseCars = 5
Config.MaxCars = 12

Config.Pay = {
	Approve = 60,
	Deny = 80,
	Arrest = 120,
	SpikeBonus = 60,
	SpeedBonus = 40, -- shrinks to zero over SpeedBonusSeconds
	SpeedBonusSeconds = 90,
	Mistake = -75,
	Escape = -100,
	CleanPanelDamage = -20,
}

-- Kilograms the scale may differ from the manifest before it is a violation.
Config.WeightTolerance = 50

-- The road runs along the X axis. Cars drive from SpawnX to ExitX.
Config.Road = {
	SpawnX = -274, -- inside the tunnel
	BayX = 0,
	GateX = 17,
	LeverX = 32,
	SpikesX = 120,
	ExitX = 276,
}

Config.Timing = {
	Arrive = 6,
	Leave = 4.5,
	RevWarning = 3, -- warning before a smuggler floors it
	Flee = 4.5,
	BetweenCars = 1.5,
}

Config.DecideDistance = 90
Config.BaseWalkSpeed = 16

return Config
