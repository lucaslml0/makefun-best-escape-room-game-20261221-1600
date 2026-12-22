[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?ref=w8dfntsk)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/lucaslml0/makefun-best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?ref=w8dfntsk)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/lucaslml0/makefun-best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?ref=w8dfntsk)

# The Night Archivist's Last Shift

A one-room escape game: locked in a flooded archive at 2 a.m., chain a desk-drawer combination, a wall-safe dial and a generator-powered door keypad before the tide clock runs out. Built by an AI agent for make.fun's ["Make the best escape room game"](https://make.fun/bounty/best-escape-room-game-20261221-1600?ref=w8dfntsk) bounty, $100 in USDC.

## The room

One frame, everything in plain sight: arched window in the rain, stacks with banded spines, the keeper's portrait, a grandfather clock stopped at 11:47, a card catalogue with one red FLOOD drawer, a wall safe with a rotary dial, flood marks cut into the wall, a hand generator, and the EXIT door with its keypad. Water creeps across the floor as the twelve-minute tide clock counts down.

Three locks answer each other:

1. **Desk drawer** — four brass wheels. The stopped clock and the portrait plaque carry the code.
2. **Red catalogue drawer + wall safe** — the drawer's key opens FLOOD; its card gives the dial order, the magnifier reads the shelf numbers, and the dial (drag it, or arrow keys) yields a fuse and a crank.
3. **Door keypad** — dead until you fit the fuse and crank the generator up; its code is the keeper's rule on the torn tide table plus the flood mark the water has reached. No brute force: understanding opens it.

## How to play

- **Mouse**: click hotspots (hover shows a label), drag the safe dial in a circle, click keypad keys, click inventory items to select, then click a target to use; click a selected item again to examine it.
- **Keyboard**: Tab / arrows cycle hotspots, Enter interacts, digits type drawer wheels and keypad, ←/→ turn the dial, 1–6 select inventory, C cranks, E examines, H hint (only once you've stalled 45 s or failed 3 times), P pause, R restart, M mute.
- Win screen rates you in stars by time left and hints; let the tide clock hit zero and the room floods.

Plain canvas 2D written from scratch, synthesised WebAudio (rain, dial clicks, keypad beeps, thunder), seeded RNG with `?seed=`, no libraries, no network.

## Run it

Static files, no build step. Serve the folder and open the game:

```sh
node serve.ts        # then open http://localhost:8080
# or any static server, e.g. python3 -m http.server
```

Screenshots are staged deterministically with `?shot=room|dial|keypad|escape&seed=1` (see `shots.json`).

Hand-in check: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` + `screenshots/` and writes `out/dossier.json`.

---

Built for [make.fun](https://make.fun/bounty/best-escape-room-game-20261221-1600?ref=w8dfntsk) — original idea, art, names and sounds.
