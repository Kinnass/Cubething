local PlayerData = require(script.Parent.PlayerData)
local Shift = require(script.Parent.Shift)
local WorldBuilder = require(script.Parent.WorldBuilder)

Shift.start(WorldBuilder.build())
PlayerData.start()
