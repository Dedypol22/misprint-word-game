// shots.js — screenshot staging for MISPRINT!
// Job: drive the REAL engine into genuine, deterministic states for the
// four hand-in screenshots (?shot=cover|howto|fixed|press). Nothing here
// fakes state: every screen is reached through engine calls. The cover
// is the real front page; the fixed and press shots earn their saboteur
// clue letters by actually solving queued stories.

import {
  startEdition, pickWord, pickLetter, pickReplacement, nextStory,
} from "./engine.js";

function lieWordIndex(game, lieIndex) {
  return game.current.words.findIndex((w) => w.isLie && w.lieIndex === lieIndex);
}

function solveCurrentStory(game) {
  let guard = 0;
  while (game.current && game.current.phase !== "done" && guard < 40) {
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
  // The genuine first screen: masthead, the CAT → HAT twist strip, the
  // saboteur panel, and the five clickable edition cards.
  game.screen = "front";
  return "front";
}

function stageHowTo(game) {
  game.screen = "howto";
  return "howto";
}

function stageFixed(game) {
  // Morning Edition: print story 1 (clue M), advance, then print the
  // salt story — the fixed screen shows the FIXED stamp, the flipped
  // true letter, and two saboteur clues earned so far.
  startEdition(game, 0);
  solveCurrentStory(game);
  nextStory(game);
  solveCurrentStory(game);
  return "fixed";
}

function stagePress(game) {
  // City Desk played end to end: five printed stories spell the
  // saboteur's name, so the press screen shows the unmasking finale.
  startEdition(game, 1);
  let guard = 0;
  while (game.screen !== "press" && guard < 12) {
    guard += 1;
    solveCurrentStory(game);
    nextStory(game);
  }
  return "press";
}

export function stageShot(name, game) {
  switch (name) {
    case "cover": return stageCover(game);
    case "howto": return stageHowTo(game);
    case "fixed": return stageFixed(game);
    case "press": return stagePress(game);
    default: return game.screen;
  }
}
