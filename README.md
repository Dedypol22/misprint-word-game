# misprint-word-game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Dedypol22/misprint-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Dedypol22/misprint-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**MISPRINT!** — *Every word is spelled right. One letter is lying.*

A broadsheet newspaper word game. Each story reads perfectly — except one word has been sabotaged by a single letter swap, turning it into a different real word that breaks the meaning ("The chef reached for more SILT"). Spellcheck cannot find it; only reading can.

**How to play:** (1) tap the word that doesn't belong, (2) tap the lying letter inside it, (3) pick the true letter from the tray — or type it. A correct fix prints the story with a red FIXED stamp and a gloss card explaining both words. Wrong picks cost ink with specific feedback, and innocent words stay marked as cleared so you never re-pick them.

**Editions:** Morning Edition (obvious funny lies) → City Desk (subtler) → Double Trouble (two lying letters, 140 ink a story) → Deadline (45 seconds a story, speed earns ink) → The Decoy Edition (one lie plus one odd-but-true word). Plus **Extra! Extra!**, an endless score chase that ends after three held stories. Perfect stories earn "Clean copy!" bonuses and streak flames; hints reveal the sentence half, then the true word's first letter. Pass an edition with 320 ink (450 in Double Trouble) and earn grades from S to D.

**Controls:** mouse or touch; keyboard ← → move, Enter select, A–Z type the true letter, H hint, N next story, Esc front page. No network, no setup — open it and play.

**Source layout:** `game/src/stories.js` (48-story bank + editions), `engine.js` (pure rules/state machine), `render.js` (all painting), `input.js` (mouse + keyboard), `shots.js` (screenshot staging), `main.js` (boot + timer).

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

## Hand in

`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`

---
<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
