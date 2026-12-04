// engine.js — the pure rules of MISPRINT! v3, with zero DOM access.
// Owns editions, daily and speed runs, lies, ink, hints, streaks,
// timers, decoys, clue letters, grades, stars, upgrades and medals,
// so render.js only paints and shots.js can drive genuine states.
// Deterministic: mulberry32 seeded RNG. An edition's six stories are
// picked so their clue letters spell the saboteur's name.

import {
  STORIES, EDITIONS, DAILY_SABOTEURS, DAILY_TAUNTS, UPGRADES, MEDALS,
  storyById, clueLetterOf, glossMap,
} from "./data.js";

export const SCORE = {
  WRONG_WORD: 10,
  WRONG_LETTER: 5,
  WRONG_REPLACEMENT: 5,
  DECOY: 5,
  HINT_COSTS: [10, 15, 20],
  PERFECT: 20,
  STREAK_PER: 5,
  STREAK_CAP: 25,
  DEADLINE_PER_SECOND: 1,
  DEADLINE_CAP: 30,
  SPEED_SECONDS: 90,
  SPEED_PERFECT_TIME: 2,
  SPEED_COMBO_MAX: 5,
};

export const INSTRUCTIONS = {
  word: "One letter is lying. Tap the word that doesn't belong.",
  wordDouble: "Two letters are lying. Tap a word that doesn't belong.",
  letter: "Now tap the lying letter.",
  replacement: "Pick the true letter — or type it.",
  oneDown: "One lie down. One to go.",
  held: "This story is held. The presses move on.",
};

const GLOSSES = glossMap();

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled(rng, arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function stripPunct(token) {
  const m = token.match(/^([^A-Za-z]*)([A-Za-z]+)([^A-Za-z]*)$/);
  if (!m) return { pre: "", core: token, post: "" };
  return { pre: m[1], core: m[2], post: m[3] };
}

function sentenceCase(upperWord, isFirst) {
  const lower = upperWord.toLowerCase();
  return isFirst ? lower.charAt(0).toUpperCase() + lower.slice(1) : lower;
}

// Pick one story per letter of the saboteur's name from the pool,
// widening to the whole bank if a letter runs dry.
function queueForName(rng, pool, name) {
  const used = new Set();
  const queue = [];
  for (const letter of name) {
    let candidates = pool.filter((s) => !used.has(s.id) && clueLetterOf(s) === letter);
    if (candidates.length === 0) {
      candidates = STORIES.filter((s) => !used.has(s.id) && clueLetterOf(s) === letter);
    }
    const pick = candidates[Math.floor(rng() * candidates.length)];
    used.add(pick.id);
    queue.push(pick);
  }
  return queue;
}

export function dailySeedFor(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  let hash = 0;
  const text = `${y}-${m}-${d}`;
  for (let i = 0; i < text.length; i++) hash = (Math.imul(hash, 31) + text.charCodeAt(i)) >>> 0;
  return { seed: hash, label: text };
}

export function createGame(seed, save) {
  const numericSeed = Number.isFinite(seed) ? Math.floor(seed) : 7;
  return {
    seed: numericSeed,
    rng: mulberry32(numericSeed),
    screen: "front",
    mode: "campaign", // campaign | daily | speed
    editionIndex: -1,
    storyQueue: [],
    storyIndex: 0,
    current: null,
    editionInk: 0,
    perfects: 0,
    solvedCount: 0,
    failedCount: 0,
    streak: 0,
    bestStreak: 0,
    mistakesTotal: 0,
    decoyTouches: 0,
    heldAny: false,
    freeHintsLeft: 0,
    lastResult: null,
    lastClue: null,
    newMedals: [],
    speed: null,
    daily: null,
    save: save || null,
    pressroomTab: "upgrades",
    shakeWord: -1,
    shakeLetter: -1,
    stampNonce: 0,
  };
}

export function editionOf(game) {
  if (game.mode === "daily") return game.daily ? game.daily.edition : null;
  return EDITIONS[game.editionIndex] || null;
}

export function saboteurOf(game) {
  const ed = editionOf(game);
  return ed ? ed.saboteur : null;
}

export function clueProgress(game) {
  const ed = editionOf(game);
  const total = ed ? ed.stories : 0;
  const letters = [];
  for (let i = 0; i < total; i++) {
    letters.push(game.clues && game.clues[i] ? game.clues[i] : null);
  }
  return { letters, total, found: letters.filter(Boolean).length, complete: total > 0 && letters.every(Boolean) };
}

export function upgradeLevel(game, id) {
  if (!game.save) return 0;
  return game.save.upgrades[id] || 0;
}

function baseInkFor(game, story) {
  const ed = editionOf(game);
  const base = game.mode === "speed" ? 100 : ed ? ed.inkPerStory : 100;
  return base + upgradeLevel(game, "pencils") * 5;
}

function wrongCost(game, base) {
  return Math.max(1, base - upgradeLevel(game, "saver") * 2);
}

function timeLimitFor(game) {
  if (game.mode === "speed") return 0;
  const ed = editionOf(game);
  if (!ed || !ed.timeLimit) return 0;
  return ed.timeLimit + upgradeLevel(game, "deadline") * 8;
}

export function beginStory(game, story) {
  const lies = story.lies.map((lie, i) => ({
    word: lie[0], truth: lie[1], at: lie[2],
    glossLie: lie[3], glossTruth: lie[4], payoff: lie[5],
    index: i, fixed: false,
  }));
  const rawTokens = story.s.split(/\s+/).filter(Boolean);
  const words = rawTokens.map((token, wi) => {
    const marker = token.match(/\{L(\d)?\}/);
    if (marker) {
      const lieIndex = marker[1] ? Number(marker[1]) - 1 : 0;
      const lie = lies[lieIndex];
      const rest = token.replace(/\{L\d?\}/, "");
      const { pre, post } = stripPunct(rest || "x");
      return {
        pre, post, core: sentenceCase(lie.word, wi === 0),
        upper: lie.word, isLie: true, lieIndex,
        isDecoy: false, cleared: false, fixed: false,
      };
    }
    const { pre, core, post } = stripPunct(token);
    const isDecoy = !!story.decoy && core.toUpperCase() === story.decoy[0];
    return {
      pre, post, core, upper: core.toUpperCase(),
      isLie: false, lieIndex: -1, isDecoy, cleared: false, fixed: false,
    };
  });
  const limit = timeLimitFor(game);
  game.current = {
    story, lies, words,
    phase: "word",
    selectedWord: -1,
    activeLieIndex: -1,
    focusWord: 0,
    focusLetter: 0,
    inkStory: baseInkFor(game, story),
    baseInk: baseInkFor(game, story),
    mistakes: 0,
    hintsUsed: 0,
    hintStage: 0,
    hintHalf: null,
    hintFirstLetter: null,
    hintMarked: false,
    timed: limit > 0,
    timeLeft: limit,
    timeLimit: limit,
    feedback: null,
    breakdown: [],
    total: 0,
    perfect: false,
    held: false,
    holdReason: "",
    taunt: "",
  };
  game.screen = "story";
  game.shakeWord = -1;
  game.shakeLetter = -1;
  return game;
}

function resetRun(game) {
  game.storyIndex = 0;
  game.editionInk = 0;
  game.perfects = 0;
  game.solvedCount = 0;
  game.failedCount = 0;
  game.streak = 0;
  game.bestStreak = 0;
  game.mistakesTotal = 0;
  game.decoyTouches = 0;
  game.heldAny = false;
  game.clues = [];
  game.lastClue = null;
  game.newMedals = [];
  game.freeHintsLeft = upgradeLevel(game, "secondlook");
}

export function editionUnlocked(game, index) {
  if (index <= 0) return true;
  if (!game.save) return true;
  const prev = EDITIONS[index - 1];
  const rec = game.save.editions[prev.id];
  return !!(rec && rec.passed);
}

export function startEdition(game, editionIndex) {
  const ed = EDITIONS[editionIndex];
  if (!ed) return game;
  game.mode = "campaign";
  game.daily = null;
  game.speed = null;
  game.editionIndex = editionIndex;
  resetRun(game);
  const pool = STORIES.filter((s) => ed.tiers.includes(s.t));
  game.storyQueue = queueForName(game.rng, pool, ed.saboteur.name);
  beginStory(game, game.storyQueue[0]);
  return game;
}

export function startDaily(game, date) {
  const when = date || new Date();
  const { seed, label } = dailySeedFor(when);
  const rng = mulberry32(seed);
  const saboteur = DAILY_SABOTEURS[Math.floor(rng() * DAILY_SABOTEURS.length)];
  const edition = {
    id: "daily", n: 0, name: "Daily Press", tiers: [1, 2, 3, 4, 5, 6],
    stories: 6, inkPerStory: 100, passInk: 380, timeLimit: 0,
    difficulty: "Daily · mixed", blurb: "Six stories, one saboteur, fresh every day.",
    trick: "A new saboteur every day — the whole bank is in play.",
    saboteur: { name: saboteur.name, role: saboteur.role, motive: `Today's saboteur is ${saboteur.name}, ${saboteur.role}. Print all six stories and the clues spell the name.`, taunts: DAILY_TAUNTS },
  };
  game.mode = "daily";
  game.editionIndex = -1;
  game.speed = null;
  game.daily = { edition, label, seed };
  resetRun(game);
  game.storyQueue = queueForName(rng, STORIES, saboteur.name);
  beginStory(game, game.storyQueue[0]);
  return game;
}

export function startSpeed(game) {
  game.mode = "speed";
  game.editionIndex = -1;
  game.daily = null;
  resetRun(game);
  game.speed = {
    timeLeft: SCORE.SPEED_SECONDS,
    combo: 1,
    score: 0,
    solved: 0,
    perfects: 0,
    over: false,
  };
  game.storyQueue = shuffled(game.rng, STORIES);
  beginStory(game, game.storyQueue[0]);
  return game;
}

export function currentStory(game) {
  return game.current;
}

export function displayInk(game) {
  if (game.mode === "speed") return game.speed ? game.speed.score : 0;
  return game.editionInk + (game.current && game.current.phase !== "done" ? Math.max(0, game.current.inkStory) : 0);
}

function setFeedback(game, kind, text, delta) {
  game.current.feedback = { kind, text, delta: delta || 0 };
}

function applyCost(game, amount, kind, text) {
  const cur = game.current;
  const cost = wrongCost(game, amount);
  cur.inkStory -= cost;
  cur.mistakes += 1;
  game.mistakesTotal += 1;
  game.streak = 0;
  if (game.mode === "speed" && game.speed) game.speed.combo = 1;
  const sab = saboteurOf(game);
  if (sab && sab.taunts && sab.taunts.length) {
    cur.taunt = sab.taunts[Math.floor(game.rng() * sab.taunts.length)];
  }
  setFeedback(game, kind, text, -cost);
  if (cur.inkStory <= 0) {
    cur.inkStory = 0;
    failStory(game, "Out of ink — this story is held.");
  }
}

export function pickWord(game, wordIndex) {
  const cur = game.current;
  if (!cur || cur.phase !== "word") return game;
  const word = cur.words[wordIndex];
  if (!word || word.cleared || word.fixed) return game;
  cur.focusWord = wordIndex;
  if (word.isLie) {
    const lie = cur.lies[word.lieIndex];
    if (lie.fixed) return game;
    cur.selectedWord = wordIndex;
    cur.activeLieIndex = lie.index;
    cur.phase = "letter";
    cur.focusLetter = 0;
    cur.taunt = "";
    setFeedback(game, "good", `“${word.core}” doesn't belong. Now find its lying letter.`, 0);
    return game;
  }
  word.cleared = true;
  game.shakeWord = wordIndex;
  if (word.isDecoy) {
    game.decoyTouches += 1;
    const gloss = cur.story.decoy ? cur.story.decoy[1] : "odd, but true";
    applyCost(game, SCORE.DECOY, "decoy", `“${word.core}” is odd but honest — ${gloss}. The lie is still hiding.`);
  } else {
    applyCost(game, SCORE.WRONG_WORD, "bad", `“${word.core}” is innocent — cleared and marked, so you won't pick it twice.`);
  }
  return game;
}

export function pickLetter(game, letterIndex) {
  const cur = game.current;
  if (!cur || cur.phase !== "letter") return game;
  const lie = cur.lies[cur.activeLieIndex];
  if (!lie) return game;
  cur.focusLetter = letterIndex;
  if (letterIndex === lie.at) {
    cur.phase = "replacement";
    cur.taunt = "";
    setFeedback(game, "good", `There it is — the letter ${lie.word.charAt(lie.at)} is lying. Print the true letter.`, 0);
    return game;
  }
  game.shakeLetter = letterIndex;
  applyCost(game, SCORE.WRONG_LETTER, "bad", `The letter ${lie.word.charAt(letterIndex)} is honest. One of its neighbours is not.`);
  return game;
}

export function pickReplacement(game, letter) {
  const cur = game.current;
  if (!cur || cur.phase !== "replacement") return game;
  const lie = cur.lies[cur.activeLieIndex];
  if (!lie) return game;
  const pick = String(letter || "").toUpperCase();
  if (!/^[A-Z]$/.test(pick)) return game;
  if (pick === lie.truth.charAt(lie.at)) {
    lie.fixed = true;
    const word = cur.words[cur.selectedWord];
    word.fixed = true;
    word.core = sentenceCase(lie.truth, cur.selectedWord === 0);
    word.upper = lie.truth;
    cur.taunt = "";
    game.stampNonce += 1;
    const remaining = cur.lies.filter((l) => !l.fixed);
    if (remaining.length === 0) {
      finishStory(game);
    } else {
      cur.phase = "word";
      cur.selectedWord = -1;
      cur.activeLieIndex = -1;
      setFeedback(game, "good", `${lie.truth} — printed! ${INSTRUCTIONS.oneDown}`, 0);
    }
    return game;
  }
  const candidate = lie.word.slice(0, lie.at) + pick + lie.word.slice(lie.at + 1);
  const known = GLOSSES.get(candidate);
  if (candidate === lie.word) {
    applyCost(game, SCORE.WRONG_REPLACEMENT, "bad", `${pick} is the lying letter itself — the story needs a different letter there.`);
  } else if (known) {
    applyCost(game, SCORE.WRONG_REPLACEMENT, "bad", `${pick} makes ${candidate} — a real word (${known}), but not this story's truth.`);
  } else {
    applyCost(game, SCORE.WRONG_REPLACEMENT, "bad", `${pick} makes “${candidate}” — not a word at all. The story wants a real one.`);
  }
  return game;
}

export function useHint(game) {
  const cur = game.current;
  if (!cur || cur.phase === "done") return game;
  const lie = cur.lies.find((l) => !l.fixed);
  if (!lie) return game;
  const stage = cur.hintStage + 1;
  if (stage > 3) {
    setFeedback(game, "hint", "No more hints for this story — the press believes in you.", 0);
    return game;
  }
  let cost = SCORE.HINT_COSTS[stage - 1];
  let free = false;
  if (game.freeHintsLeft > 0) {
    game.freeHintsLeft -= 1;
    cost = 0;
    free = true;
  }
  cur.hintStage = stage;
  cur.hintsUsed += 1;
  cur.inkStory -= cost;
  const wordIdx = cur.words.findIndex((w) => w.isLie && w.lieIndex === lie.index);
  if (stage === 1) {
    const half = wordIdx < cur.words.length / 2 ? "first" : "second";
    cur.hintHalf = half;
    setFeedback(game, "hint", `Hint: the lying word hides in the ${half} half of the story.${free ? " (Second Look — free.)" : ""}`, -cost);
  } else if (stage === 2) {
    cur.hintFirstLetter = lie.truth.charAt(0);
    setFeedback(game, "hint", `Hint: the true word starts with ${lie.truth.charAt(0)}.${free ? " (Second Look — free.)" : ""}`, -cost);
  } else {
    cur.hintMarked = true;
    if (cur.phase === "word") {
      cur.selectedWord = wordIdx;
      cur.activeLieIndex = lie.index;
      cur.phase = "letter";
    }
    setFeedback(game, "hint", `Hint: the lying letter in “${lie.word}” is marked. Tap it.${free ? " (Second Look — free.)" : ""}`, -cost);
  }
  if (cur.inkStory <= 0) {
    cur.inkStory = 0;
    failStory(game, "Out of ink — this story is held.");
  }
  return game;
}

function finishStory(game) {
  const cur = game.current;
  cur.phase = "done";
  const perfect = cur.mistakes === 0 && cur.hintsUsed === 0;
  cur.perfect = perfect;
  if (perfect) {
    game.streak += 1;
    game.perfects += 1;
  } else {
    game.streak = 0;
  }
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  const perfectBonus = perfect ? SCORE.PERFECT + upgradeLevel(game, "stamp") * 10 : 0;
  const streakBonus = perfect && game.streak > 1
    ? Math.min(SCORE.STREAK_CAP, (game.streak - 1) * (SCORE.STREAK_PER + upgradeLevel(game, "combo") * 5))
    : 0;
  const timeBonus = cur.timed ? Math.min(SCORE.DEADLINE_CAP, Math.max(0, cur.timeLeft) * SCORE.DEADLINE_PER_SECOND) : 0;
  const total = Math.max(0, cur.inkStory) + perfectBonus + streakBonus + timeBonus;
  const lines = [{ label: "Story ink", value: cur.baseInk }];
  const spent = cur.baseInk - Math.max(0, cur.inkStory);
  if (spent > 0) lines.push({ label: "Mistakes & hints", value: -spent });
  if (perfectBonus) lines.push({ label: "Clean copy! (perfect)", value: perfectBonus });
  if (streakBonus) lines.push({ label: `Perfect streak ×${game.streak}`, value: streakBonus });
  if (timeBonus) lines.push({ label: "Deadline speed", value: timeBonus });
  cur.breakdown = lines;
  cur.total = total;
  game.solvedCount += 1;

  if (game.mode === "speed" && game.speed) {
    if (perfect) {
      game.speed.combo = Math.min(SCORE.SPEED_COMBO_MAX, game.speed.combo + 1);
      game.speed.timeLeft += SCORE.SPEED_PERFECT_TIME;
      game.speed.perfects += 1;
    }
    game.speed.score += total * game.speed.combo;
    game.speed.solved += 1;
    cur.speedGain = total * game.speed.combo;
    cur.speedCombo = game.speed.combo;
  } else {
    game.editionInk += total;
    const firstLie = cur.lies[0];
    const clueLetter = firstLie.truth.charAt(firstLie.at);
    game.clues[game.storyIndex] = clueLetter;
    game.lastClue = { letter: clueLetter, index: game.storyIndex };
  }

  if (game.save) {
    for (const lie of cur.lies) {
      const key = `${lie.word}>${lie.truth}`;
      if (!game.save.ledger.includes(key)) game.save.ledger.push(key);
    }
    game.save.lifetimeInk += total;
    game.save.bank += total;
    game.save.storiesPrinted += 1;
    checkMedals(game);
  }
  game.screen = "fixed";
}

export function failStory(game, reason) {
  const cur = game.current;
  if (!cur || cur.phase === "done") return game;
  cur.phase = "done";
  cur.held = true;
  cur.holdReason = reason || "This story is held.";
  cur.total = 0;
  cur.breakdown = [{ label: "Story held", value: 0 }];
  game.failedCount += 1;
  game.heldAny = true;
  game.streak = 0;
  if (game.mode === "speed" && game.speed) game.speed.combo = 1;
  for (const lie of cur.lies) {
    if (!lie.fixed) {
      const word = cur.words.find((w) => w.isLie && w.lieIndex === lie.index);
      if (word) {
        word.fixed = true;
        word.core = sentenceCase(lie.truth, cur.words.indexOf(word) === 0);
        word.upper = lie.truth;
      }
      lie.fixed = true;
      lie.revealed = true;
    }
  }
  game.screen = "fixed";
  return game;
}

export function tickTimer(game, seconds) {
  if (game.mode === "speed" && game.speed && !game.speed.over) {
    if (game.screen !== "story" && game.screen !== "fixed") return game;
    game.speed.timeLeft -= seconds;
    if (game.speed.timeLeft <= 0) {
      game.speed.timeLeft = 0;
      game.speed.over = true;
      if (game.screen === "story") failStory(game, "Time! The press run ends here.");
      game.lastResult = editionResult(game);
      if (game.save) {
        game.save.speedBest = Math.max(game.save.speedBest || 0, game.speed.score);
        checkMedals(game);
      }
      game.screen = "press";
    }
    return game;
  }
  const cur = game.current;
  if (!cur || !cur.timed || cur.phase === "done" || game.screen !== "story") return game;
  cur.timeLeft -= seconds;
  if (cur.timeLeft <= 0) {
    cur.timeLeft = 0;
    failStory(game, "Deadline missed — this story is held.");
  }
  return game;
}

export function gradeFor(pct) {
  if (pct >= 0.9) return "S";
  if (pct >= 0.75) return "A";
  if (pct >= 0.6) return "B";
  if (pct >= 0.45) return "C";
  return "D";
}

export function starsFor(pct, passed) {
  if (!passed) return 0;
  if (pct >= 0.85) return 3;
  if (pct >= 0.7) return 2;
  return 1;
}

export function editionResult(game) {
  if (game.mode === "speed") {
    const sp = game.speed || { score: 0, solved: 0, perfects: 0 };
    return {
      isSpeed: true, isDaily: false, ink: sp.score, maxInk: 0, pct: 0,
      grade: "—", stars: 0, passed: false, perfects: sp.perfects,
      solved: sp.solved, failed: game.failedCount, unmasked: false,
      clues: [], saboteur: null, bestStreak: game.bestStreak,
    };
  }
  const ed = editionOf(game);
  if (!ed) return null;
  const maxInk = ed.stories * (ed.inkPerStory + upgradeLevel(game, "pencils") * 5);
  const ink = game.editionInk;
  const pct = Math.min(1, ink / maxInk);
  const passed = ink >= ed.passInk;
  const progress = clueProgress(game);
  return {
    isSpeed: false, isDaily: game.mode === "daily",
    ink, maxInk, pct, grade: gradeFor(pct), stars: starsFor(pct, passed),
    passed, perfects: game.perfects, solved: game.solvedCount,
    failed: game.failedCount, passInk: ed.passInk,
    unmasked: progress.complete, clues: progress.letters,
    saboteur: ed.saboteur, bestStreak: game.bestStreak,
    edition: ed, dailyLabel: game.daily ? game.daily.label : null,
  };
}

function awardMedal(game, id) {
  if (!game.save) return;
  if (!game.save.medals.includes(id)) {
    game.save.medals.push(id);
    const medal = MEDALS.find((m) => m.id === id);
    if (medal) game.newMedals.push(medal);
  }
}

export function checkMedals(game) {
  if (!game.save) return;
  const save = game.save;
  if (save.storiesPrinted >= 1) awardMedal(game, "first-fix");
  if (save.ledger.length >= 50) awardMedal(game, "collector");
  if (save.ledger.length >= 150) awardMedal(game, "lexicon");
  if (save.lifetimeInk >= 5000) awardMedal(game, "baron");
  if (game.mode === "speed" && game.speed && game.speed.score >= 1500) awardMedal(game, "speed-demon");
  const unmaskedCount = Object.values(save.editions).filter((r) => r.unmasked).length;
  if (unmaskedCount >= 1) awardMedal(game, "hunter");
  if (unmaskedCount >= EDITIONS.length) awardMedal(game, "master-hunter");
  if (save.dailyStreak >= 3) awardMedal(game, "devotee");
}

function recordEditionResult(game, result) {
  if (!game.save || !result || result.isSpeed) return;
  const save = game.save;
  if (result.isDaily) {
    const today = game.daily.label;
    if (save.lastDaily !== today) {
      const yesterday = new Date(Date.now() - 86400000);
      const yLabel = dailySeedFor(yesterday).label;
      save.dailyStreak = save.lastDaily === yLabel ? save.dailyStreak + 1 : 1;
      save.lastDaily = today;
    }
    save.dailyBest = Math.max(save.dailyBest || 0, result.ink);
    checkMedals(game);
    return;
  }
  const ed = result.edition;
  const prev = save.editions[ed.id] || { bestInk: 0, bestGrade: null, stars: 0, passed: false, unmasked: false, plays: 0 };
  const rank = { S: 5, A: 4, B: 3, C: 2, D: 1 };
  prev.plays += 1;
  prev.bestInk = Math.max(prev.bestInk, result.ink);
  if (!prev.bestGrade || rank[result.grade] > rank[prev.bestGrade]) prev.bestGrade = result.grade;
  prev.stars = Math.max(prev.stars, result.stars);
  prev.passed = prev.passed || result.passed;
  prev.unmasked = prev.unmasked || result.unmasked;
  save.editions[ed.id] = prev;
  if (result.passed && result.failed === 0 && result.perfects === ed.stories) awardMedal(game, "clean-sweep");
  if (ed.id === "deadline" && result.passed && game.mistakesTotal === 0) awardMedal(game, "flawless");
  if (ed.id === "decoy" && result.passed && game.decoyTouches === 0) awardMedal(game, "dodger");
  if (result.passed && game.heldAny) awardMedal(game, "comeback");
  checkMedals(game);
}

export function nextStory(game) {
  if (game.screen !== "fixed") return game;
  if (game.mode === "speed") {
    if (game.speed && game.speed.over) {
      game.lastResult = editionResult(game);
      if (game.save) {
        game.save.speedBest = Math.max(game.save.speedBest || 0, game.speed.score);
        checkMedals(game);
      }
      game.screen = "press";
      return game;
    }
    game.storyIndex += 1;
    if (game.storyIndex >= game.storyQueue.length) {
      game.storyQueue = shuffled(game.rng, STORIES);
      game.storyIndex = 0;
    }
    beginStory(game, game.storyQueue[game.storyIndex]);
    return game;
  }
  if (game.storyIndex + 1 < game.storyQueue.length) {
    game.storyIndex += 1;
    beginStory(game, game.storyQueue[game.storyIndex]);
    return game;
  }
  const result = editionResult(game);
  game.lastResult = result;
  recordEditionResult(game, result);
  const allPassed = game.save
    ? EDITIONS.every((ed) => game.save.editions[ed.id] && game.save.editions[ed.id].passed)
    : false;
  game.screen = game.mode === "campaign" && allPassed && result.passed ? "complete" : "press";
  return game;
}

export function buyUpgrade(game, id) {
  if (!game.save) return { ok: false, reason: "No pressroom save." };
  const upgrade = UPGRADES.find((u) => u.id === id);
  if (!upgrade) return { ok: false, reason: "Unknown upgrade." };
  const level = game.save.upgrades[id] || 0;
  if (level >= upgrade.costs.length) return { ok: false, reason: "Already at full level." };
  const cost = upgrade.costs[level];
  if (game.save.bank < cost) return { ok: false, reason: `Needs ${cost} ink — you have ${game.save.bank}.` };
  game.save.bank -= cost;
  game.save.upgrades[id] = level + 1;
  return { ok: true, level: level + 1, cost };
}

export function goFront(game) {
  game.screen = "front";
  game.shakeWord = -1;
  game.shakeLetter = -1;
  return game;
}

export function goHowTo(game) {
  game.screen = "howto";
  return game;
}

export function goPressroom(game, tab) {
  game.screen = "pressroom";
  if (tab) game.pressroomTab = tab;
  return game;
}

export function moveFocus(game, dir) {
  const cur = game.current;
  if (!cur || game.screen !== "story") return game;
  if (cur.phase === "letter") {
    const lie = cur.lies[cur.activeLieIndex];
    const len = lie ? lie.word.length : 0;
    cur.focusLetter = Math.max(0, Math.min(len - 1, cur.focusLetter + dir));
  } else if (cur.phase === "word") {
    cur.focusWord = Math.max(0, Math.min(cur.words.length - 1, cur.focusWord + dir));
  }
  return game;
}

export function confirmFocus(game) {
  const cur = game.current;
  if (game.screen === "fixed") return nextStory(game);
  if (!cur || game.screen !== "story") return game;
  if (cur.phase === "word") return pickWord(game, cur.focusWord);
  if (cur.phase === "letter") return pickLetter(game, cur.focusLetter);
  return game;
}

export { storyById };
