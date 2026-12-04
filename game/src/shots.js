// shots.js — screenshot staging for MISPRINT! v3.
// Drives the REAL engine into genuine, deterministic states for the
// four hand-in screenshots (?shot=cover|howto|fixed|press). Nothing
// here fakes state: every screen is reached through engine calls,
// clue letters are earned by actually solving queued stories, and
// the press shot unmasks a saboteur by printing a whole edition.

import {
  startEdition, pickWord, pickLetter, pickReplacement, nextStory,
} from "./engine.js";

function lieWordIndex(game, lieIndex) {
  return game.current.words.findIndex((w) => w.isLie && w.lieIndex === lieIndex);
}

function solveCurrentStory(game) {
  let guard = 0;
  while (game.current && game.current.phase !== "done" && guard < 60) {
    guard += 1;
    const cur = game.current;
    const lie = cur.lies.find((l) => !l.fixed);
    if (!lie) break;
    if (cur.phase === "word") pickWord(game, lieWordIndex(game, lie.index));
    else if (cur.phase === "letter") pickLetter(game, lie.at);
    else if (cur.phase === "replacement") pickReplacement(game, lie.truth.charAt(lie.at));
    else break;
  }
}

function stageCover(game) {
  // The genuine first screen: masthead, the CAT → HAT twist strip
  // with the campaign's counts, the saboteur panel, mode cards and
  // all seven edition cards.
  game.screen = "front";
  return "front";
}

function stageHowTo(game) {
  game.screen = "howto";
  return "howto";
}

function stageFixed(game) {
  // Morning Edition: print story 1 (clue M), advance, then print
  // story 2 — the fixed screen shows the FIXED stamp, the flipped
  // true letter, the gloss cards and two saboteur clues earned.
  startEdition(game, 0);
  solveCurrentStory(game);
  nextStory(game);
  solveCurrentStory(game);
  return "fixed";
}

function stagePress(game) {
  // City Desk played end to end: six printed stories spell the
  // saboteur's name, so press time shows the unmasking finale with
  // grade, stars and the case file closed.
  startEdition(game, 1);
  let guard = 0;
  while (game.screen !== "press" && game.screen !== "complete" && guard < 16) {
    guard += 1;
    solveCurrentStory(game);
    nextStory(game);
  }
  return game.screen;
}

function stageStory(game) {
  // Mid-play: Morning Edition story 1 with the guilty word already
  // tapped, so the letter tiles are on screen. Used for playtest
  // evidence; the hand-in uses the four shots in shots.json.
  startEdition(game, 0);
  const lie = game.current.lies[0];
  pickWord(game, lieWordIndex(game, lie.index));
  return "story";
}

export function stageShot(name, game) {
  switch (name) {
    case "cover": return stageCover(game);
    case "howto": return stageHowTo(game);
    case "fixed": return stageFixed(game);
    case "press": return stagePress(game);
    case "story": return stageStory(game);
    default: return game.screen;
  }
}
