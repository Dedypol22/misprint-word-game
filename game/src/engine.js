// engine.js — the pure game state machine for MISPRINT!
// Job: own all rules and state (editions, lies, ink, hints, streaks,
// deadline, decoys, the saboteur clue letters, and the 60-second
// Deadline Rush) with zero DOM access, so render.js only paints and
// shots.js can drive genuine states.
// Deterministic: mulberry32 seeded RNG. Edition story queues are fixed
// in stories.js so each printed story's first true letter spells the
// edition saboteur's name, one clue letter per story. Deadline Rush
// deals single-lie stories back to back against one shared clock:
// perfect fixes earn a speed bonus plus a growing streak bonus and
// buy back two seconds; a held story costs three.

import { STORIES, EDITIONS, storiesForTier, storyById } from "./stories.js";

export const SCORE = {
  BASE: 100,
  DOUBLE_BASE: 140,
  WRONG_WORD: -10,
  WRONG_LETTER: -5,
  WRONG_REPLACEMENT: -5,
  DECOY: -5,
  HINT: -15,
  PERFECT: 20,
  STREAK_PER: 5,
  STREAK_CAP: 25,
  DEADLINE_PER_SECOND: 1,
  DEADLINE_CAP: 30,
  EXTRA_FAILS_TO_END: 3,
};

export const RUSH = {
  DURATION: 60,
  BASE: 100,
  SPEED_MAX: 30,
  SPEED_PER_SECOND: 2,
  STREAK_STEP: 20,
  STREAK_CAP_STEPS: 5,
  PERFECT_TIME_BONUS: 2,
  FAIL_TIME_PENALTY: 3,
  GRADE_S: 1200,
  GRADE_A: 900,
  GRADE_B: 650,
  GRADE_C: 400,
};

export const INSTRUCTIONS = {
  word: "One letter is lying. Tap the word that doesn't belong.",
  wordDouble: "Two letters are lying. Tap a word that doesn't belong.",
  letter: "Now tap the lying letter.",
  replacement: "Pick the true letter.",
  oneDown: "One lie down. One to go.",
};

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

function sentenceCase(upperWord, isFirst) {
  const lower = upperWord.toLowerCase();
  return isFirst ? lower.charAt(0).toUpperCase() + lower.slice(1) : lower;
}

function stripPunct(token) {
  const m = token.match(/^([^A-Za-z]*)([A-Za-z]+)([^A-Za-z]*)$/);
  if (!m) return { pre: "", core: token, post: "" };
  return { pre: m[1], core: m[2], post: m[3] };
}

export function createGame(seed) {
  const numericSeed = Number.isFinite(seed) ? Math.floor(seed) : 7;
  return {
    seed: numericSeed,
    rng: mulberry32(numericSeed),
    screen: "front",
    editionIndex: null,
    isExtra: false,
    isRush: false,
    rush: null,
    bestRush: null,
    storyQueue: [],
    storyIndex: 0,
    current: null,
    editionInk: 0,
    totalInk: 0,
    extraInk: 0,
    streak: 0,
    perfects: 0,
    failedCount: 0,
    solvedCount: 0,
    bestGrades: {},
    completedEditions: [],
    clues: [],
    unmaskedEditions: [],
    lastClue: null,
    lastBreakdown: null,
    lastResult: null,
    shakeWord: -1,
    shakeLetter: -1,
  };
}

export function editionOf(game) {
  return game.editionIndex == null ? null : EDITIONS[game.editionIndex];
}

export function saboteurOf(game) {
  const ed = editionOf(game);
  return ed && ed.saboteur ? ed.saboteur : null;
}

export function clueProgress(game) {
  const ed = editionOf(game);
  const total = ed ? ed.stories : 0;
  const letters = [];
  for (let i = 0; i < total; i++) letters.push(game.clues[i] || null);
  return { letters, total, found: letters.filter(Boolean).length, complete: total > 0 && letters.every(Boolean) };
}

function baseInkFor(game, story) {
  if (game.isRush) return RUSH.BASE;
  if (story.tier === 3) return SCORE.DOUBLE_BASE;
  const ed = editionOf(game);
  return ed ? ed.inkPerStory : SCORE.BASE;
}

export function rushPool() {
  return STORIES.filter((s) => s.tier === 1 || s.tier === 2 || s.tier === 4);
}

export function rushSpeedBonus(elapsedSeconds) {
  return Math.max(0, RUSH.SPEED_MAX - RUSH.SPEED_PER_SECOND * Math.max(0, elapsedSeconds));
}

export function rushStreakBonus(streakBefore) {
  return RUSH.STREAK_STEP * Math.min(RUSH.STREAK_CAP_STEPS, Math.max(0, streakBefore));
}

export function rushGradeFor(score) {
  if (score >= RUSH.GRADE_S) return "S";
  if (score >= RUSH.GRADE_A) return "A";
  if (score >= RUSH.GRADE_B) return "B";
  if (score >= RUSH.GRADE_C) return "C";
  return "D";
}

export function beginStory(game, story) {
  const lies = story.lies.map((lie, i) => ({ ...lie, index: i, fixed: false }));
  let text = story.text;
  if (lies.length === 1) text = text.replace("{lie}", "@@0@@");
  lies.forEach((lie, i) => { text = text.replace(`{lie${i + 1}}`, `@@${i}@@`); });

  const rawTokens = text.split(/\s+/).filter(Boolean);
  const words = rawTokens.map((token, wi) => {
    const marker = token.match(/@@(\d+)@@/);
    if (marker) {
      const lieIndex = Number(marker[1]);
      const lie = lies[lieIndex];
      const rest = token.replace(/@@\d+@@/, "");
      return {
        index: wi, lieIndex, isLie: true, isDecoy: false,
        wordText: lie.word, truthText: lie.truth,
        display: sentenceCase(lie.word, wi === 0), post: rest,
        cleared: false, fixed: false,
      };
    }
    const { pre, core, post } = stripPunct(token);
    const isDecoy = !!story.decoy && core.toUpperCase() === story.decoy.word.toUpperCase();
    return {
      index: wi, lieIndex: -1, isLie: false, isDecoy,
      wordText: core.toUpperCase(), truthText: core.toUpperCase(),
      display: pre + core, post, cleared: false, fixed: false,
    };
  });

  const ed = editionOf(game);
  game.current = {
    story, words, lies,
    phase: "word",
    activeLieIndex: -1,
    selectedWord: -1,
    selectedLetter: -1,
    focusWord: 0,
    focusLetter: 0,
    inkStory: baseInkFor(game, story),
    baseInk: baseInkFor(game, story),
    mistakes: 0,
    mistakeInk: 0,
    hintsUsed: 0,
    hintInk: 0,
    hintLevel: 0,
    hintHalf: null,
    hintLetter: null,
    decoyCleared: false,
    clueLetter: null,
    elapsed: 0,
    timeLeft: ed && ed.timeLimit ? ed.timeLimit : 0,
    timed: !game.isRush && !!(ed && ed.timeLimit),
    failed: false,
    failReason: null,
    feedback: { kind: "info", text: lies.length > 1 ? INSTRUCTIONS.wordDouble : INSTRUCTIONS.word, delta: 0 },
    instruction: lies.length > 1 ? INSTRUCTIONS.wordDouble : INSTRUCTIONS.word,
  };
  game.screen = "story";
  game.shakeWord = -1;
  game.shakeLetter = -1;
  game.lastClue = null;
  return game.current;
}

export function startEdition(game, editionIndex) {
  const ed = EDITIONS[editionIndex];
  if (!ed) return game;
  game.editionIndex = editionIndex;
  game.isExtra = false;
  game.isRush = false;
  game.rush = null;
  const queued = (ed.queue || []).map((id) => storyById(id)).filter(Boolean);
  game.storyQueue = queued.length === ed.stories
    ? queued
    : shuffled(game.rng, storiesForTier(ed.tier)).slice(0, ed.stories);
  game.storyIndex = 0;
  game.editionInk = 0;
  game.streak = 0;
  game.perfects = 0;
  game.failedCount = 0;
  game.solvedCount = 0;
  game.clues = new Array(ed.stories).fill(null);
  game.lastClue = null;
  game.lastBreakdown = null;
  game.lastResult = null;
  beginStory(game, game.storyQueue[0]);
  return game;
}

export function startExtra(game) {
  game.editionIndex = null;
  game.isExtra = true;
  game.isRush = false;
  game.rush = null;
  game.storyQueue = shuffled(game.rng, STORIES);
  game.storyIndex = 0;
  game.extraInk = 0;
  game.streak = 0;
  game.perfects = 0;
  game.failedCount = 0;
  game.solvedCount = 0;
  game.clues = [];
  game.lastClue = null;
  game.lastBreakdown = null;
  game.lastResult = null;
  beginStory(game, game.storyQueue[0]);
  return game;
}

export function startRush(game) {
  game.editionIndex = null;
  game.isExtra = false;
  game.isRush = true;
  game.storyQueue = shuffled(game.rng, rushPool());
  game.storyIndex = 0;
  game.streak = 0;
  game.perfects = 0;
  game.failedCount = 0;
  game.solvedCount = 0;
  game.clues = [];
  game.lastClue = null;
  game.lastBreakdown = null;
  game.lastResult = null;
  game.rush = {
    timeLeft: RUSH.DURATION,
    score: 0,
    streak: 0,
    bestStreak: 0,
    solved: 0,
    failed: 0,
    perfects: 0,
    unfinished: 0,
    lastGain: 0,
    lastTimeDelta: 0,
    ended: false,
  };
  beginStory(game, game.storyQueue[0]);
  return game;
}

export function rushResult(game) {
  const rush = game.rush || { score: 0, solved: 0, failed: 0, perfects: 0, bestStreak: 0, unfinished: 0 };
  return {
    isRush: true,
    isExtra: false,
    score: rush.score,
    ink: rush.score,
    grade: rushGradeFor(rush.score),
    solved: rush.solved,
    failed: rush.failed,
    perfects: rush.perfects,
    bestStreak: rush.bestStreak,
    unfinished: rush.unfinished,
    storiesPlayed: rush.solved + rush.failed + rush.unfinished,
    best: game.bestRush,
    unmasked: false,
    clues: [],
    saboteur: null,
  };
}

function endRush(game) {
  const rush = game.rush;
  if (!rush || rush.ended) return game;
  rush.ended = true;
  rush.timeLeft = 0;
  if (game.current && game.current.phase !== "done") rush.unfinished = 1;
  const result = rushResult(game);
  if (!game.bestRush || result.score > game.bestRush.score) {
    game.bestRush = { score: result.score, grade: result.grade };
    result.best = game.bestRush;
    result.newBest = true;
  }
  game.lastResult = result;
  game.screen = "rush-end";
  return game;
}

export function currentStory(game) {
  return game.current;
}

export function displayInk(game) {
  if (game.isRush) return game.rush ? game.rush.score : 0;
  return game.isExtra ? game.extraInk : game.editionInk;
}

function setFeedback(game, kind, text, delta) {
  game.current.feedback = { kind, text, delta: delta || 0 };
}

function applyCost(game, amount, kind, text) {
  const cur = game.current;
  cur.inkStory += amount;
  cur.mistakeInk += amount;
  cur.mistakes += 1;
  setFeedback(game, kind, text, amount);
  if (cur.inkStory <= 0) failStory(game, "ink");
}

export function pickWord(game, wordIndex) {
  const cur = game.current;
  if (!cur || game.screen !== "story" || cur.phase !== "word") return game;
  const word = cur.words[wordIndex];
  if (!word) return game;
  game.shakeWord = -1;
  game.shakeLetter = -1;
  cur.focusWord = wordIndex;

  if (word.fixed) {
    setFeedback(game, "info", "Already fixed. Nice stamp, though.", 0);
    return game;
  }
  if (word.isLie) {
    const lie = cur.lies[word.lieIndex];
    if (!lie.fixed) {
      cur.activeLieIndex = word.lieIndex;
      cur.selectedWord = wordIndex;
      cur.selectedLetter = -1;
      cur.focusLetter = 0;
      cur.phase = "letter";
      cur.instruction = INSTRUCTIONS.letter;
      setFeedback(game, "good", "Found it. Now tap the lying letter.", 0);
      return game;
    }
  }
  if (word.isDecoy) {
    if (word.cleared) {
      setFeedback(game, "info", "Cleared already — odd, but true.", 0);
      return game;
    }
    word.cleared = true;
    cur.decoyCleared = true;
    game.shakeWord = wordIndex;
    applyCost(game, SCORE.DECOY, "warn", `Odd — but true! ${cur.story.decoy.gloss}.`);
    return game;
  }
  if (word.cleared) {
    setFeedback(game, "info", "That word is innocent — already cleared.", 0);
    return game;
  }
  word.cleared = true;
  game.shakeWord = wordIndex;
  applyCost(game, SCORE.WRONG_WORD, "bad", "That word is innocent.");
  return game;
}

export function pickLetter(game, letterIndex) {
  const cur = game.current;
  if (!cur || game.screen !== "story" || cur.phase !== "letter") return game;
  const lie = cur.lies[cur.activeLieIndex];
  if (!lie) return game;
  cur.focusLetter = letterIndex;
  if (letterIndex === lie.at) {
    cur.selectedLetter = letterIndex;
    game.shakeLetter = -1;
    cur.phase = "replacement";
    cur.instruction = INSTRUCTIONS.replacement;
    setFeedback(game, "good", "That letter is lying. Pick the true letter.", 0);
  } else {
    game.shakeLetter = letterIndex;
    applyCost(game, SCORE.WRONG_LETTER, "bad", "That letter is honest.");
  }
  return game;
}

export function pickReplacement(game, letter) {
  const cur = game.current;
  if (!cur || game.screen !== "story" || cur.phase !== "replacement") return game;
  const lie = cur.lies[cur.activeLieIndex];
  if (!lie) return game;
  const pick = String(letter || "").toUpperCase();
  if (!/^[A-Z]$/.test(pick)) return game;
  const candidate = lie.word.slice(0, lie.at) + pick + lie.word.slice(lie.at + 1);

  if (pick === lie.truth.charAt(lie.at)) {
    lie.fixed = true;
    game.shakeLetter = -1;
    const word = cur.words[cur.selectedWord];
    word.fixed = true;
    word.display = sentenceCase(lie.truth, cur.selectedWord === 0);
    cur.selectedWord = -1;
    cur.selectedLetter = -1;
    const remaining = cur.lies.filter((l) => !l.fixed);
    if (remaining.length === 0) {
      finishStory(game);
    } else {
      cur.phase = "word";
      cur.activeLieIndex = -1;
      cur.instruction = INSTRUCTIONS.oneDown;
      setFeedback(game, "good", `${INSTRUCTIONS.oneDown} Tap the other word that doesn't belong.`, 0);
    }
  } else {
    game.shakeLetter = lie.at;
    applyCost(game, SCORE.WRONG_REPLACEMENT, "bad", `“${candidate}” still limps. Try another letter.`);
  }
  return game;
}

export function useHint(game) {
  const cur = game.current;
  if (!cur || game.screen !== "story" || cur.phase === "done") return game;
  const lie = cur.lies.find((l) => !l.fixed);
  if (!lie) return game;
  if (cur.hintLevel >= 2) {
    setFeedback(game, "info", "No more hints on this story. Trust your eyes.", 0);
    return game;
  }
  cur.hintLevel += 1;
  cur.hintsUsed += 1;
  cur.hintInk += SCORE.HINT;
  cur.inkStory += SCORE.HINT;
  if (cur.hintLevel === 1) {
    const wordIdx = cur.words.findIndex((w) => w.isLie && w.lieIndex === lie.index);
    const half = wordIdx < cur.words.length / 2 ? "first" : "second";
    cur.hintHalf = half;
    setFeedback(game, "hint", `Hint: the lie hides in the ${half} half of the sentence.`, SCORE.HINT);
  } else {
    cur.hintLetter = lie.truth.charAt(0);
    setFeedback(game, "hint", `Hint: the true word starts with “${cur.hintLetter}”.`, SCORE.HINT);
  }
  if (cur.inkStory <= 0) failStory(game, "ink");
  return game;
}

function finishRushStory(game) {
  const cur = game.current;
  const rush = game.rush;
  cur.phase = "done";
  const perfect = cur.mistakes === 0 && cur.hintsUsed === 0;
  const speedBonus = rushSpeedBonus(cur.elapsed);
  let streakBonus = 0;
  let points = 0;
  let timeDelta = 0;
  if (perfect) {
    streakBonus = rushStreakBonus(rush.streak);
    points = RUSH.BASE + speedBonus + streakBonus;
    rush.streak += 1;
    rush.bestStreak = Math.max(rush.bestStreak, rush.streak);
    rush.perfects += 1;
    timeDelta = RUSH.PERFECT_TIME_BONUS;
    rush.timeLeft = Math.min(RUSH.DURATION, rush.timeLeft + timeDelta);
  } else {
    points = Math.max(0, cur.inkStory) + Math.floor(speedBonus / 2);
    rush.streak = 0;
  }
  rush.score += points;
  rush.solved += 1;
  rush.lastGain = points;
  rush.lastTimeDelta = timeDelta;
  game.streak = rush.streak;
  game.perfects = rush.perfects;
  game.solvedCount = rush.solved;
  game.totalInk += points;
  const lines = [{ label: perfect ? "Story printed" : "Story ink left", value: perfect ? RUSH.BASE : Math.max(0, cur.inkStory) }];
  if (cur.mistakeInk < 0) lines.push({ label: "Mistakes", value: cur.mistakeInk });
  if (cur.hintInk < 0) lines.push({ label: "Hints", value: cur.hintInk });
  if (speedBonus) lines.push({ label: `Speed bonus (${cur.elapsed}s)`, value: perfect ? speedBonus : Math.floor(speedBonus / 2) });
  if (streakBonus) lines.push({ label: `Streak bonus ×${rush.streak}`, value: streakBonus });
  if (timeDelta) lines.push({ label: "Perfect — clock +2s", value: timeDelta });
  game.lastBreakdown = {
    base: RUSH.BASE, mistakeInk: cur.mistakeInk, hintInk: cur.hintInk,
    perfectBonus: 0, streakBonus, timeBonus: speedBonus,
    total: points, perfect, failed: false, rush: true, timeDelta, lines,
  };
  cur.clueLetter = null;
  game.lastClue = null;
  if (rush.timeLeft <= 0) return endRush(game);
  game.screen = "rush-fixed";
  return game;
}

function finishStory(game) {
  if (game.isRush) return finishRushStory(game);
  const cur = game.current;
  cur.phase = "done";
  const perfect = cur.mistakes === 0 && cur.hintsUsed === 0;
  let perfectBonus = 0;
  let streakBonus = 0;
  if (perfect) {
    game.streak += 1;
    game.perfects += 1;
    perfectBonus = SCORE.PERFECT;
    streakBonus = Math.min(SCORE.STREAK_CAP, SCORE.STREAK_PER * game.streak);
  } else {
    game.streak = 0;
  }
  let timeBonus = 0;
  if (cur.timed && cur.timeLeft > 0) {
    timeBonus = Math.min(SCORE.DEADLINE_CAP, cur.timeLeft * SCORE.DEADLINE_PER_SECOND);
  }
  const total = Math.max(0, cur.inkStory) + perfectBonus + streakBonus + timeBonus;
  const lines = [{ label: "Story ink", value: cur.baseInk }];
  if (cur.mistakeInk < 0) lines.push({ label: "Mistakes", value: cur.mistakeInk });
  if (cur.hintInk < 0) lines.push({ label: "Hints", value: cur.hintInk });
  if (perfectBonus) lines.push({ label: "Clean copy! (perfect)", value: perfectBonus });
  if (streakBonus) lines.push({ label: `Perfect streak ×${game.streak}`, value: streakBonus });
  if (timeBonus) lines.push({ label: "Deadline speed bonus", value: timeBonus });
  game.lastBreakdown = { base: cur.baseInk, mistakeInk: cur.mistakeInk, hintInk: cur.hintInk, perfectBonus, streakBonus, timeBonus, total, perfect, failed: false, lines };
  if (game.isExtra) game.extraInk += total; else game.editionInk += total;
  game.totalInk += total;
  game.solvedCount += 1;
  // Saboteur arc: a printed story reveals one clue letter — the true
  // letter of its first lie. Five printed stories spell the name.
  if (!game.isExtra && editionOf(game)) {
    const firstLie = cur.lies[0];
    const clueLetter = firstLie.truth.charAt(firstLie.at);
    cur.clueLetter = clueLetter;
    game.clues[game.storyIndex] = clueLetter;
    game.lastClue = { letter: clueLetter, position: game.storyIndex, total: game.storyQueue.length };
  } else {
    cur.clueLetter = null;
    game.lastClue = null;
  }
  game.screen = "fixed";
  return game;
}

export function failStory(game, reason) {
  const cur = game.current;
  if (!cur || cur.phase === "done") return game;
  cur.phase = "done";
  cur.failed = true;
  cur.failReason = reason || "ink";
  cur.clueLetter = null;
  game.lastClue = null;
  game.streak = 0;
  game.failedCount += 1;
  if (game.isRush) {
    const rush = game.rush;
    rush.failed += 1;
    rush.streak = 0;
    rush.lastGain = 0;
    rush.lastTimeDelta = -RUSH.FAIL_TIME_PENALTY;
    rush.timeLeft = Math.max(0, rush.timeLeft - RUSH.FAIL_TIME_PENALTY);
    cur.lies.forEach((lie) => {
      if (!lie.fixed) {
        const word = cur.words.find((w) => w.isLie && w.lieIndex === lie.index);
        if (word) { word.fixed = true; word.display = sentenceCase(lie.truth, word.index === 0); }
        lie.fixed = true;
      }
    });
    game.lastBreakdown = {
      base: RUSH.BASE, mistakeInk: cur.mistakeInk, hintInk: cur.hintInk,
      perfectBonus: 0, streakBonus: 0, timeBonus: 0,
      total: 0, perfect: false, failed: true, rush: true, timeDelta: -RUSH.FAIL_TIME_PENALTY,
      lines: [{ label: "Story held — clock −3s, streak reset", value: 0 }],
    };
    if (rush.timeLeft <= 0) return endRush(game);
    game.screen = "rush-fixed";
    return game;
  }
  cur.lies.forEach((lie) => {
    if (!lie.fixed) {
      const word = cur.words.find((w) => w.isLie && w.lieIndex === lie.index);
      if (word) { word.fixed = true; word.display = sentenceCase(lie.truth, word.index === 0); }
      lie.fixed = true;
    }
  });
  game.lastBreakdown = {
    base: cur.baseInk, mistakeInk: cur.mistakeInk, hintInk: cur.hintInk,
    perfectBonus: 0, streakBonus: 0, timeBonus: 0, total: 0, perfect: false, failed: true,
    lines: [{ label: reason === "time" ? "Deadline missed — story held" : "Out of ink — story held", value: 0 }],
  };
  game.screen = "fixed";
  return game;
}

export function tickTimer(game, seconds) {
  const step = seconds == null ? 1 : seconds;
  if (game.isRush) {
    const rush = game.rush;
    if (!rush || rush.ended) return game;
    if (game.screen !== "story" && game.screen !== "rush-fixed") return game;
    rush.timeLeft -= step;
    if (game.screen === "story" && game.current && game.current.phase !== "done") {
      game.current.elapsed += step;
    }
    if (rush.timeLeft <= 0) endRush(game);
    return game;
  }
  const cur = game.current;
  if (!cur || game.screen !== "story" || !cur.timed || cur.phase === "done") return game;
  cur.timeLeft -= step;
  if (cur.timeLeft <= 0) {
    cur.timeLeft = 0;
    failStory(game, "time");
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

export function editionResult(game) {
  if (game.isRush) return rushResult(game);
  const ed = editionOf(game);
  if (game.isExtra || !ed) {
    return { ink: game.extraInk, maxInk: 0, pct: 0, grade: "—", passed: false, perfects: game.perfects, solved: game.solvedCount, failed: game.failedCount, isExtra: true, unmasked: false, clues: [], saboteur: null };
  }
  const maxInk = ed.stories * ed.inkPerStory;
  const ink = game.editionInk;
  const pct = Math.min(1, ink / maxInk);
  const passed = ink >= ed.passInk;
  const progress = clueProgress(game);
  return { ink, maxInk, pct, grade: gradeFor(pct), passed, perfects: game.perfects, solved: game.solvedCount, failed: game.failedCount, passInk: ed.passInk, isExtra: false, unmasked: progress.complete, clues: progress.letters, saboteur: ed.saboteur || null };
}

export function nextStory(game) {
  if (game.isRush) {
    if (game.screen !== "rush-fixed") return game;
    if (!game.rush || game.rush.ended || game.rush.timeLeft <= 0) return endRush(game);
    game.storyIndex += 1;
    if (game.storyIndex >= game.storyQueue.length) {
      game.storyQueue = shuffled(game.rng, rushPool());
      game.storyIndex = 0;
    }
    beginStory(game, game.storyQueue[game.storyIndex]);
    return game;
  }
  if (game.screen !== "fixed") return game;
  if (game.isExtra) {
    if (game.failedCount >= SCORE.EXTRA_FAILS_TO_END) {
      game.lastResult = editionResult(game);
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
  const ed = editionOf(game);
  if (game.storyIndex + 1 < game.storyQueue.length) {
    game.storyIndex += 1;
    beginStory(game, game.storyQueue[game.storyIndex]);
    return game;
  }
  const result = editionResult(game);
  game.lastResult = result;
  const prevBest = game.bestGrades[ed.id];
  const rank = { S: 5, A: 4, B: 3, C: 2, D: 1 };
  if (!prevBest || rank[result.grade] > rank[prevBest]) game.bestGrades[ed.id] = result.grade;
  if (result.passed && !game.completedEditions.includes(ed.id)) game.completedEditions.push(ed.id);
  if (result.unmasked && !game.unmaskedEditions.includes(ed.id)) game.unmaskedEditions.push(ed.id);
  game.screen = ed.id === "decoy" && result.passed ? "complete" : "press";
  return game;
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
  if (game.screen === "fixed" || game.screen === "rush-fixed") return nextStory(game);
  if (!cur || game.screen !== "story") return game;
  if (cur.phase === "word") return pickWord(game, cur.focusWord);
  if (cur.phase === "letter") return pickLetter(game, cur.focusLetter);
  return game;
}
