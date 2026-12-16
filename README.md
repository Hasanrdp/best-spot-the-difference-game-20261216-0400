# best-spot-the-difference-game-20261216-0400

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Hasanrdp/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Hasanrdp/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Almost Twins** — a spot-the-difference game in three hand-drawn scenes. Each
scene shows an original and its twin side by side: a night observatory with a
suspicious cat, a morning greenhouse with a well-dressed bird, and a harbor at
last light where the boat SENJA comes home. Eight details disagree in every
scene. Click either picture to mark one; a golden ring keeps every find, the
big counter up top always says how many are still hiding, and a message names
each difference as you catch it. Wrong clicks cost five seconds, hints cost
fifty points and pulse gold around one hiding spot, and finishing all three
scenes earns a star rating. Keyboard play works too: arrows move the
magnifier, Tab switches twin, Enter marks, H hints, R restarts, M mutes the
synthesised chimes. All art is procedural canvas drawing — no images, no
libraries, no network requests.

## Run it

```sh
python3 -m http.server --directory game 8080
# then open http://localhost:8080
```

Hand it in the way the grader runs it:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `game/` and `screenshots/` into `out/` and writes `out/dossier.json`
with the vendored make.fun library. The four screenshots are real renders of
the game's own code, posed through its `?shot=play|green|harbor|win` states.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
