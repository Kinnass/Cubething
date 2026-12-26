local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Panels = require(script.Parent.Panels)
local UI = require(script.Parent.UI)
local Upgrades = require(ReplicatedStorage.Shared.Upgrades)

local Shop = {}

local heading
local rows = {}

function Shop.create(gui, onBuy)
	local body
	body, heading = Panels.create(gui, "Shop", "EQUIPMENT LOCKER", Vector2.new(640, 360), UDim2.fromScale(0.5, 0.52), Vector2.new(0.5, 0.5))
	UI.list(12).Parent = body
	for i, upgrade in Upgrades.List do
		local name = UI.text({ Position = UDim2.fromOffset(16, 10), Size = UDim2.new(1, -190, 0, 24), TextSize = 18, Font = Enum.Font.GothamBold })
		local now = UI.text({ Position = UDim2.fromOffset(16, 34), Size = UDim2.new(1, -190, 0, 18), TextSize = 13, TextColor3 = UI.Colors.Muted })
		local after = UI.text({ Position = UDim2.fromOffset(16, 53), Size = UDim2.new(1, -190, 0, 18), TextSize = 13, TextColor3 = UI.Colors.Amber })
		local buy = UI.button({
			AnchorPoint = Vector2.new(1, 0.5),
			Position = UDim2.new(1, -14, 0.5, 0),
			Size = UDim2.fromOffset(140, 46),
			BackgroundColor3 = UI.Colors.Good,
			Text = "",
		}, function()
			onBuy(upgrade.id)
		end)
		UI.frame({
			Name = upgrade.id,
			Parent = body,
			LayoutOrder = i,
			Size = UDim2.new(1, 0, 0, 82),
			BackgroundColor3 = UI.Colors.PanelLight,
		}, { UI.corner(8), name, now, after, buy })
		rows[upgrade.id] = { name = name, now = now, after = after, buy = buy }
	end
end

function Shop.render(profile)
	heading.Text = "EQUIPMENT LOCKER     $" .. profile.money
	for _, upgrade in Upgrades.List do
		local row = rows[upgrade.id]
		local level = profile.upgrades[upgrade.id]
		local price = upgrade.prices[level + 1]
		row.name.Text = upgrade.name .. "   LEVEL " .. (level + 1)
		row.now.Text = "Now: " .. upgrade.levels[level + 1]
		row.after.Text = if price then "Next: " .. upgrade.levels[level + 2] else "Fully upgraded"
		row.buy.Text = if price then "$" .. price else "MAX"
		row.buy.BackgroundColor3 = if price and profile.money >= price then UI.Colors.Good else UI.Colors.Muted
	end
end

return Shop
