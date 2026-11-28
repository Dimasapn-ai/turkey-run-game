# Gobble Run — Escape to the Woods

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Dimasapn-ai/turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Dimasapn-ai/turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

An original turkey escape game for the make.fun **turkey-run-game-01** bounty.

Tilly the turkey bolts from the farmhouse on Thanksgiving morning. Farmer Bram
is right behind her with a carving fork, the kitchen ovens are glowing, and
carving knives are flying. Run 2,000 metres across the Farmyard and the
Kitchen Yard to the Freedom Gate in the Back Woods.

## Play

```sh
node serve.ts
# open http://localhost:8080
```

- **← → / A D** — run
- **↑ / W / Space** — jump the fences
- **↓ / S** — duck the thrown carving knives
- **H** — hide in a hay bale so Bram loses your trail
- **P** — pause · **Click / Enter** — start and restart

Grab corn for score, thread past ovens and knives for near-miss bonuses, and
watch your three lives in the HUD. Get caught (or burned out of lives) and the
end screen tells the sad tale — escape and Tilly vanishes into the woods.

The game is plain static files under `game/` with no build step and no network
requests. `main.ts` hands the entry in: it copies `game/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored
`buildDossier` library.

## License

MIT
