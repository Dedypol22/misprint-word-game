# misprint-word-game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Dedypol22/misprint-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Dedypol22/misprint-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**MISPRINT! — Fix the Lying Letter, Beat the Deadline.** *Every word is spelled right. One letter is lying.*

A broadsheet newspaper word game. Each story reads perfectly — except one word has been sabotaged by a single letter swap, turning it into a different real word that breaks the meaning ("The chef reached for more SILT"). Spellcheck cannot find it; only reading can. The front page of THE DAILY MISPRINT shows the whole twist in one glance — "He wore a CAT → HAT" — above the five edition cards and the case file on **The Saboteur**: someone is feeding lying letters into the press, and every story you print reveals one clue letter. Print all five stories in an edition and the clues spell the saboteur's name, unmasked at press time with a red SABOTEUR UNMASKED stamp.

**How to play:** (1) tap the word that doesn't belong, (2) tap the lying letter inside it, (3) pick the true letter from the tray — or type it. A correct fix slams the story with a red FIXED stamp, flips the true letter into place, and prints a gloss card explaining both words. Wrong picks cost ink, shake with specific feedback, and innocent words stay marked as cleared so you never re-pick them. The HUD tracks your ink meter and your five saboteur clue letters; a held story reveals no clue.

**Editions:** Morning Edition (obvious funny lies) → City Desk (subtler) → Double Trouble (two lying letters, 140 ink a story) → Deadline (45 seconds a story, speed earns ink) → The Decoy Edition (one lie plus one odd-but-true word). Each edition hides its own saboteur behind five queued stories. Plus **Extra! Extra!**, an endless score chase that ends after three held stories. Perfect stories earn "Clean copy!" bonuses and streak flames; hints reveal the sentence half, then the true word's first letter. Pass an edition with 320 ink (450 in Double Trouble) and earn grades from S to D.

**Deadline Rush (60 seconds):** stories back to back against one shared clock, dealt from the single-lie bank. A perfect fix scores 100 + a speed bonus (up to +30, shrinking 2 per second) + a streak bonus (+20 per streak step, up to +100) and buys back +2 seconds; a messy fix keeps its leftover ink plus half the speed bonus and resets the streak; a held story costs −3 seconds. The next story deals itself about a second after each fix — no button-mashing, just reading fast. Grades: S ≥ 1200 · A ≥ 900 · B ≥ 650 · C ≥ 400, with your best rush kept on the front page.

**Controls:** mouse or touch; keyboard ← → move, Enter select, A–Z type the true letter, H hint, N next story, Esc front page. No network, no setup — open it and play.

**Source layout:** `game/src/stories.js` (60-story bank, editions, saboteurs), `engine.js` (pure rules/state machine incl. clue letters and Deadline Rush), `render.js` (all painting: front page, rush HUD, unmasking), `input.js` (mouse + keyboard), `shots.js` (screenshot staging: cover, mid-fix gameplay, rush mid-run, press finale), `main.js` (boot + press clocks).

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

## Hand in

`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`

---
<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
