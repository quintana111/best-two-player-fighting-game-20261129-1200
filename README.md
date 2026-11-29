# EMBER CLASH — two-player fighting game

[![best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/quintana111/best-two-player-fighting-game-20261129-1200/rank.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/quintana111/best-two-player-fighting-game-20261129-1200/reward.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)

An original 2D canvas fighting game: KAZE (swift wind, teal) vs ROKKA
(heavy stone, orange) in an ember-temple arena. Title/versus screens,
health bars + meter + 60s timer + round pips (best of 3), light punch
(fast, short range), heavy kick (slow, long range), special projectile
(50 meter), block (hold back), jump, crouch, double-tap dash, hitstop,
hit sparks, screen shake, damage numbers, KO slow-mo + "K.O." banner +
winner screen, restart. P2 AI toggle (T) for solo play. WebAudio
synthesised sound effects, no files, no network.

P1: WASD move, F light, G heavy, H special. P2: arrows move, K light,
L heavy, ; special. Enter starts, R restarts.

## Run

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` into the resolved output directory and writes
`dossier.json` with the vendored `vendor/makefun-game.ts`. Open
`game/index.html` in desktop Chrome to play (static files, no network).

## Entry

- Competition: [best-two-player-fighting-game-20261129-1200](https://make.fun/c/best-two-player-fighting-game-20261129-1200)
  — "Make the best two-player fighting game", $100, top 50.
- Account: @quintana33.
- License: MIT.
