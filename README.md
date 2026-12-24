# Motor Defense

Motor Keep must stand.

A ten-wave merge tower defense game from Jolly Chubby Studio. The Trafficon are marching on a garage fortress. Build a defense from civilian vehicles, move them out of danger and combine matching pairs to unlock their heaviest weapons.

**English · 繁體中文**

## Play

Serve the directory as static files and open `index.html`. For an offline copy, run `node build.cjs` and open `Motor-Defense.html` in a modern browser. An optional first argument selects the output path. The build requires Node 18 or newer and no installed packages.

Each deployment costs 50 coins. The button shows the next vehicle. Choose an empty bay first or let the game place the vehicle. Drag a vehicle onto a bay to move, swap or merge. You can also select the two bays in sequence. Start each wave when ready. You can still deploy, merge and reposition during combat.

| Vehicle line | Tier I | Tier II | Tier III | Role |
| --- | --- | --- | --- | --- |
| Motorcycle | Scooter | Mid Motorcycle | Large Motorcycle | Single-target rapid fire and twin bursts |
| Construction | Forklift | Bulldozer | Mining Truck | Splash damage |
| Emergency | Patrol Car | Fire Engine | Crash Tender | Slows targets |
| Sports | Mini Hatch | Sport Sedan | GT Supercar | Critical hit every third volley |
| Builders | Mini Excavator | Full-Size Excavator | Ultra-Heavy-Lift Crane | Winches pull enemies back along the road |

Two matching vehicles evolve into one of the next tier. Merging also clears a stun. Tier III is the limit. Select a vehicle to see its reach. The four island bays cover multiple sections of road.

The fourth and eighth deployments are Mini Excavators. Combine them into a Full-Size Excavator, then merge two of those for an Ultra-Heavy-Lift Crane. Place Builders where the pull brings enemies back into another vehicle's range. A blocked lane shortens the pull, and the Overlord moves only 35% of the normal distance. Enemies must regain ground before another winch can pull them again.

A green light means a Signal Warrior is marching. Yellow marks a bay for attack. Red fires a stun beam. Move the vehicle during the warning to evade it. The Overlord on wave 10 can stun nearby bays at once, and a single breach by the boss destroys the gate.

## Controls

| Action | Input |
| --- | --- |
| Select and confirm | Click, tap or Enter |
| Move, swap or merge | Drag, or select the source and then the destination |
| Navigate | Tab or arrow keys |
| Deploy | D |
| Start wave | Space |
| Change speed | F |
| Pause or resume | P |
| Cancel or go back | Escape |
| Sound | M |
| Field manual | H |

The game supports landscape and portrait layouts, optional English callouts, reduced motion and fullscreen where available. Language, preferences, best cleared wave and victories stay in browser storage when available. An active battle pauses on loss of focus. Reloading starts a new session.

## Project

- `src/sim.js` implements simulation, three parallel movement lanes, the vehicle deck, five weapon profiles, status effects and the wave schedule.
- `src/enemy.js` draws animated articulated Trafficon with cached body poses and dynamic lights.
- `src/base.js`, `src/ui.js`, `src/world.js` and `src/play.js` handle assets, localization, input, audio, battlefield rendering, menus and the frame loop.
- `assets/` holds the front and rear vehicle sheets, environment, key art and prerecorded MP3 clips.
- `node --test test/*.cjs` checks the game rules, a full seeded run, input handling and the portable build.

Simulation runs at a fixed 60 Hz. Double speed advances the simulation twice as quickly. The source build uses relative paths. The portable build embeds all assets and scripts and makes no external requests.

See [credits](CREDITS.md).
