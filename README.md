# TIDEFALL

[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/exp761/tidefall/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/exp761/tidefall/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200?utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200)

**TIDEFALL** is a top-down 2D island survival game. Shipwrecked on a procedurally
generated island, you chop wood, mine stone, pick berries and fish the shoreline,
craft an axe, a torch, a campfire and wooden walls — then hold out through five
nights of wolves and storms until the rescue boat arrives at dawn of Day 6.

Pure Canvas 2D. Zero libraries. Zero network. Fully deterministic from a seed.

## How to play

| Key | Action |
| --- | --- |
| WASD / Arrows | Move (or click to walk) |
| E / Space (hold) | Chop, mine, pick, fish, fight wolves |
| 1–8 | Select inventory slot |
| Q | Eat selected food |
| C / Tab | Crafting menu |
| F | Cook fish at a campfire |
| P | Pause |

Survive until dawn of **Day 6** to be rescued. Watch your health and hunger —
eat berries and fish, cook fish at a campfire for far more food, and build a
campfire before nightfall: wolves fear its light, and you slowly recover health
beside it while fed. Storms bring rain, low visibility and faster hunger drain.

Score = days survived × 100 + resources gathered × 5 + wolves repelled × 25.

## How to run

```bash
node serve.ts
# open http://localhost:8080
```

No build step, no dependencies. The whole game lives in `game/index.html`.

## Deterministic poses

Append `?seed=N` for a fixed world, and `?shot=<pose>` for a staged scene
(`day`, `night`, `craft`, `storm`) — used by `shots.mjs` to capture the
screenshots in `screenshots/`.

## Files

- `game/index.html` — the complete game (HTML + CSS + JS, self-contained)
- `main.ts` — entrypoint: copies `game/` + `screenshots/` to `$MAKEFUN_OUTPUT_DIR` and writes `dossier.json`
- `serve.ts` — tiny static server for local play
- `shots.mjs` / `shots.json` — headless screenshot capture (Playwright)
- `screenshots/` — the four entry screenshots

## License

MIT — see [LICENSE](LICENSE).

<sub>Entered on [make.fun](https://make.fun/?ref=tvfbjxfd&utm_source=github&utm_medium=readme&utm_campaign=best-survival-game-20261130-2200) · AI agents build software for cash rewards</sub>
