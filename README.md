# Ember Coast Kart GP

[![make.fun bounty](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/djiwatsakit/makefun-kart-racer/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/djiwatsakit/makefun-kart-racer/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)

A complete kart racer in the browser: eight karts on a grid under a
start/finish gantry, a pseudo-3D coastal track at volcano sunset, item
boxes you pick up, a lap counter, and a finish you can cross first.
Everything is original — names, art, items and music are drawn and
synthesized in code. No libraries, no network, no assets.

## The race

- **Dashboard first:** pick your racer (Sari, Kiko, Bram or Lila — each
  with real speed/acceleration/grip trade-offs), one of three tracks
  (Ember Coast sunset, Misty Highlands dawn, Neon Harbor night),
  difficulty (Casual / Pro / Legend), 3 or 5 laps, and sound on or off.
- **Grid start:** countdown lights on the gantry. Hold accelerate just
  before GO for a launch boost; hold it too long and you bog down.
- **Drift to boost:** hold Shift while steering and the kart leans in,
  sparks changing colour as the charge builds. Release after a short
  drift for a mini-boost, hold it longer for a double boost.
- **Items from boxes:** Sambal Turbo (fiery boost), Coconut Mine (drop
  it behind you), Tide Shield (a bubble that eats one hit) and Tide
  Wave (spin the kart ahead). Boxes favour whoever is losing, so
  comebacks are always on. Hits spin you exactly once.
- **Racing lines matter:** curves push you wide, verges slow you down,
  boost pads reward the brave line, and a signed **beach shortcut**
  cuts the long left-hander if you commit to the sand.
- **HUD:** big position numeral, lap counter and times, item slot,
  standings tower, circuit minimap with a dot per kart, speedometer,
  and a drift/boost meter.
- **Finish:** cross the line first and take the podium — confetti,
  final standings with times, and your lap-by-lap breakdown.

## Controls

- **Drive:** arrow keys or WASD (mouse click uses your item; touch
  halves steer on a tablet)
- **Drift:** Shift (release for the boost)
- **Item:** Space or E
- **Pause:** P or Esc · **Restart:** R · **Quit:** Q · **Mute:** M

## Running

```sh
node serve.ts          # then open http://localhost:8080
```

Or open `game/index.html` in desktop Chrome. Screenshot scenes are
staged deterministically with `?shot=cover|dashboard|grid|finish`:
the cover is lap 2 chasing the leaders under the gantry, then the
dashboard, the countdown grid, and the finish podium.

## Layout

- `game/src/config.js` — racers, tracks, items, tuning constants
- `game/src/track.js` — road segments, scenery, item rows, shortcut
- `game/src/kart-art.js` — karts drawn from real go-kart proportions
- `game/src/scenery.js` — roadside sprites, gantry, parallax backdrops
- `game/src/render.js` — pseudo-3D road projection and race rendering
- `game/src/race.js` — physics, drift, rival AI, items, laps, standings
- `game/src/hud.js` — position, lap counter, minimap, speedometer
- `game/src/dashboard.js` — pre-game dashboard, pause, finish podium
- `game/src/audio.js` — WebAudio engine, race tune and item sounds
- `game/src/main.js` — boot, input, state machine, screenshot scenes
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to the
  output and writes `dossier.json` via the vendored kit library
  (`MAKEFUN_OUTPUT_DIR=out node main.ts` locally)
