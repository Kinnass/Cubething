# Anything to Declare?

A co-op border checkpoint game for Roblox. Check papers, scan cars, pry open hiding
places and stop smugglers before they reach the border.

Inspired by the checkpoint genre, with its own name, country and setting. Contraband is
harmless on purpose (cheese, stolen paintings), because Roblox does not allow drugs.

## Play it

1. Open `AnythingToDeclare.rbxl` in Roblox Studio.
2. Press **Play** (F5). The map is built when the game starts, so the editor only shows
   grass and a spawn pad.
3. Walk into the booth and hold **E** at the shift board.

## How a shift works

1. A car stops in the bay. Press **E** at the driver's window to check the papers.
2. Compare them with the car, the plates and the scale. **R** opens the rulebook and
   **Q** the papers.
3. Hold **E** on a hiding place to UV scan it, and **F** to pry it open. Glow can be plain
   grease, and opening an empty spot costs $20.
4. Approve, deny, or arrest. Arrests need contraband you actually found.
5. Some smugglers run. Arrest them within 3 seconds, or pull the yellow SPIKES lever.

Three mistakes end the shift with half pay. A new rule unlocks on most of the first five days.

## Build and test

Needs [Rojo](https://rojo.space) and [Lune](https://lune-org.github.io/docs).

```bash
tests/check.sh
```

This builds `build/AnythingToDeclare.rbxl` and plays it with a simulated player. The
simulation checks rules, scoring, saving and properties, but it is not Roblox: physics,
networking, touch controls and the final look have to be checked in Studio.

## Where things are

- `src/shared/Config.luau`: pay, timing and difficulty
- `src/shared/Catalog.luau`: names, countries, vehicles and contraband
- `src/shared/Rules.luau`: what is checked, and from which day
- `src/server/Shift.luau`: the flow of a shift
- `src/server/WorldBuilder.luau`: the map
- `src/client`: menus and car animation

## Known limits

- Progress only saves once the game is published to Roblox.
- Anyone in the server can approve or deny, so strangers can spoil a shift. Use small or
  private servers until there is a vote or a shift leader.
- There is one placeholder sound and no music.
