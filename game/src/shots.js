// shots.js — screenshot staging for MISPRINT!
// Job: drive the REAL engine into genuine, deterministic states for the
// four hand-in screenshots (?shot=cover|gameplay|rush|press). Nothing
// here fakes state: every screen is reached through engine calls. The
// cover is the real front page with its Deadline Rush banner; the
// gameplay shot stops mid-fix with the true-letter tray open; the rush
// shot earns its score, streak and clock through real solves and real
// timer ticks; the press shot earns its saboteur unmasking by actually
// solving a whole edition.

import {
  startEdition, startRush, pickWord, pickLetter, pickReplacement, nextStory, tickTimer,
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
  // Deadline Rush banner, the saboteur panel, and the edition cards.
  game.screen = "front";
  return "front";
}

function stageGameplay(game) {
  // Morning Edition, mid-fix: story 1 printed clean (clue M banked,
  // streak lit), then on the salt story the guilty word and its lying
  // letter are picked — the shot freezes with the true-letter tray
  // open, one tap from the FIXED stamp.
  startEdition(game, 0);
  solveCurrentStory(game);
  nextStory(game);
  const lie = game.current.lies[0];
  pickWord(game, lieWordIndex(game, lie.index));
  pickLetter(game, lie.at);
  return "story";
}

function stageRush(game) {
  // Deadline Rush mid-run: two perfect fixes banked through real
  // solves and real clock ticks (score and streak earned, +2s bought
  // back each time), third story open with its guilty word picked so
  // the letter tiles show under a running clock.
  startRush(game);
  tickTimer(game, 6);
  solveCurrentStory(game);
  nextStory(game);
  tickTimer(game, 5);
  solveCurrentStory(game);
  nextStory(game);
  tickTimer(game, 8);
  const lie = game.current.lies.find((l) => !l.fixed);
  pickWord(game, lieWordIndex(game, lie.index));
  return "story";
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
    case "gameplay": return stageGameplay(game);
    case "rush": return stageRush(game);
    case "press": return stagePress(game);
    default: return game.screen;
  }
}
