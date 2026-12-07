# makefun-best-point-and-click-game-20261206-2000

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/yafiteesss/makefun-best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/yafiteesss/makefun-best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Lantern Keeper** — a point-and-click adventure in two painted scenes: the keeper's study and a moonlit garden. Elder Maren's sky-lights have gone out. Click the glowing hotspots, find the brass key, open the chest for the Star Chart, wake the stone lantern, gather a moonpetal from the fountain, and bring the lights back before dawn.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network, no dependencies: `game/` is plain HTML, CSS and ES modules on one canvas. `?seed=N` fixes the decorative scatter; `?shot=start|study|garden|win` stages a moment for a screenshot.

## Play

- **Study** — Moon Window, Dusty Bookshelf, Fireplace, Locked Chest, Garden Door, Elder Maren.
- **Garden** — Old Fountain, Stone Lantern, Moonrose Bush, and the door back inside.
- **Inventory** — Brass Lantern and Old Map from the start; the Brass Key, the Star Chart and a Moonpetal join them as the puzzle chain unfolds. Click an object, then a hotspot, to use it.
- **Dialogue** — every hotspot answers with a line from Maren or the traveller; click the dialogue bar to continue.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
