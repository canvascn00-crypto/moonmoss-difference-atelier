# moonmoss-difference-atelier

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/canvascn00-crypto/moonmoss-difference-atelier/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/canvascn00-crypto/moonmoss-difference-atelier/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Moonmoss Atelier** is a hand-drawn spot-the-difference hunt through seven
moonlit little worlds: a mossy cottage garden, a desert night market, a
cloudtop tea house, a firefly bamboo grove, a velvet circus, a snowglobe
village square, and the grand atelier itself. Every picture is drawn in
vector shapes on canvas — no image files, no network requests, no build step.

49 differences hide across the seven levels: colours that swap, bells and
foxes that vanish, clocks that jump, cats and frogs and carousel horses that
turn around, prices that flip their digits, and moons that change phase.

## How to play

- Click a difference on **either picture**. Wrong clicks cost 5 seconds and
  break your combo.
- Finds within 6 seconds of each other build a **combo multiplier**.
- **Hint (H)** pulses golden rings around one unfound difference.
- **Lens (Z)** magnifies the same spot on both pictures at once.
- **Arrow keys / WASD** steer a crosshair, **Enter** confirms; **P** pauses,
  **M** mutes, **R** restarts, **?** opens help.
- Beat the moon-clock to earn stars and unlock the next world. Progress is
  saved in your browser.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 in desktop Chrome
```

Or serve the `game/` folder with any static file server and open
`game/index.html`. Node 22.18 or later is needed for `serve.ts` and for the
hand-in program:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library.

## Layout

- `game/index.html` + `game/styles.css` — page chrome and HUD
- `game/src/scene-art.js` — the seven hand-drawn scenes and drawing pen
- `game/src/scenes.js` — level names, clocks and difference hiding places
- `game/src/main.js` — game flow, scoring, overlays
- `game/src/effects.js` — markers, hint rings, lens, crosshair, sparkles
- `game/src/input.js` — mouse and keyboard
- `game/src/state.js` — hunt state and saved progress
- `game/src/audio.js` — original WebAudio chimes (no audio files)
- `screenshots/` — real renders of the game in a browser

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
