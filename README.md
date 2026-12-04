# misprint-word-game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Dedypol22/misprint-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Dedypol22/misprint-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**MISPRINT! — 180 stories, 210 lying letters, 7 saboteurs to unmask.** *Every word is spelled right. One letter is lying.*

A broadsheet newspaper word game. Each story reads perfectly — except one word has been sabotaged by a single letter swap, turning it into a different real word that breaks the meaning ("He wore a CAT to keep his head warm"). Spellcheck cannot find it; only reading can. Seven saboteurs are feeding lying letters into the press: every story you print reveals one clue letter, and printing all six stories in an edition spells the saboteur's name, unmasked at press time under a red SABOTEUR UNMASKED stamp.

**How to play:** (1) tap the word that doesn't belong, (2) tap the lying letter inside it, (3) print the true letter from the tray — or type it. A correct fix slams the story with a FIXED stamp, flips the true letter into place, and prints a gloss card explaining both words. Wrong picks cost ink and answer with specific feedback — innocent words stay marked as cleared, decoys explain themselves, and a wrong letter that forms another real word is glossed, not just denied. Saboteurs taunt you when you slip. A three-stage hint ladder points at the guilty half, the true first letter, then marks the lying letter itself.

**The campaign:** seven editions × six stories, unlocked in order — Morning Edition (obvious funny lies) → City Desk (subtler) → Double Trouble (two lies, 140 ink) → Deadline (40 seconds a story, speed earns ink) → The Decoy Edition (one lie plus one odd-but-true word) → Masterclass (long words, near-identical pairs like COMPUTER/COMMUTER) → The Editor's Revenge (doubles, decoys, long words and the clock at once). Each edition hides its own saboteur with a signature trick, a motive, and three taunts; pass for grades S–D and up to three stars. The bank behind it all: **180 stories, 210 lying letters and 30 decoys** across six tiers.

**Two more presses:** the **Daily Press** deals six stories and a fresh saboteur every day, seeded deterministically by the date, with a persistent streak and a shareable result line; the **Speed Press** is a 90-second score chase where perfect stories raise your combo to ×5 and add press time.

**The Pressroom:** every story you print banks ink. Spend it on six upgrades × three levels (Sharper Pencils, Second Look, Longer Deadline, Combo Press, Ink Saver, Golden Stamp), file every corrected pair in the 210-pair Corrections Ledger, and earn twelve medals from First Fix to Lexicon Legend. Progress — stars, unmasked saboteurs, bank, ledger, medals, streaks and best scores — saves on the device. Synthesized pressroom sounds (stamp thud, chime, buzz) come with a mute switch.

**Controls:** mouse or touch; keyboard ← → move, Enter select, A–Z type the true letter, H hint, N next story, Esc front page. No network, no setup — open it and play, from phone to desktop.

**Source layout:** `game/src/data.js` (180-story bank, 7 editions, 12 daily saboteurs, upgrades, medals), `engine.js` (pure rules: campaign, daily, speed, hints, grades, stars, medals), `render.js` (all painting: front page, HUD, unmasking, pressroom), `input.js` (mouse + keyboard), `save.js` (localStorage pressroom), `audio.js` (WebAudio pressroom sounds), `shots.js` (screenshot staging through the real engine), `main.js` (boot + press clock).

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

## Hand in

`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`

---
<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
