# Emberfall Isles — Open World

A single-file, playable 2D top-down open-world adventure built with HTML5 Canvas.
Explore a large archipelago, visit three villages, fight monsters, collect Ember
Shards, complete a quest chain, light the ancient beacons, and defeat the
Ember Warden before your health runs out.

No build step, no dependencies, no external assets — everything (art, sound,
world, UI) is generated in code inside `game/index.html`.

## How to play

### Option A — just open it
Open `game/index.html` in any modern browser (desktop or mobile).

### Option B — local server (recommended)
```bash
python3 main.py            # prints instructions, then serves the game
python3 main.py --port 8000
python3 main.py --no-serve # print instructions only
```
Then visit <http://localhost:8000/> in your browser. Press `Ctrl+C` to stop.

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Move | `W A S D` / arrow keys | Left virtual joystick |
| Sprint | Hold `Shift` | Push joystick to the edge |
| Attack | `Space` / `J` | **ATK** button |
| Interact / talk / light beacon | `E` | **E** button |
| Pause | `P` / `Esc` | Pause button (top right) |
| Mute | `M` | — |
| Restart after win/lose | `Enter` / button | Button |

## The quest chain

1. **Gather 5 Ember Shards** scattered across the isles (orange crystals).
2. **Defeat 8 monsters** — slimes, wolves and ember imps roam between villages.
3. **Light 3 ancient beacons** — stand beside a stone beacon and press `E`.
   One beacon hides on each of the outer isles; follow the minimap markers.
4. **Defeat the Ember Warden** — the boss awakens at the central shrine once
   all three beacons burn. Beat it to win.

Talk to villagers (`E`) for hints and small heals. Hearts restore health,
coins add score. Night falls on a real day/night cycle: monsters hit harder
and move faster after dark, so light beacons and rest near villages when you can.
Swimming between isles is possible but slow — bridges are faster.

You lose when your health reaches zero. You win when the Ember Warden falls.
Score is based on shards, coins, kills and remaining health.

## World

- **3200 × 2400** world with a following camera and a live minimap
- 5 islands linked by bridges and swimmable channels
- 3 villages (Emberfall, Tidehaven, Pinewatch) with houses and named NPCs
- 3 enemy types plus a boss, with chase AI, knockback and health bars
- Particles, screen shake, procedural sound effects, day/night lighting
- Full HUD: health, stamina, shards, coins, kills, clock, quest tracker

## Project layout

```
emberfall-isles-open-world/
├── LICENSE
├── README.md
├── main.py                 # entry point: prints help, serves game/ via http.server
├── transcripts/
│   └── session.md          # build-session summary
└── game/
    └── index.html          # the entire game, single file
```

## License

MIT — see [LICENSE](LICENSE). Copyright (c) 2026 huangdexian7-crypto.
