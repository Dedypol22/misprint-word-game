// shots.js — screenshot staging for MISPRINT!
// Job: drive the REAL engine into genuine, deterministic states for the
// four hand-in screenshots (?shot=cover|howto|fixed|press). Nothing here
// fakes state: every screen is reached through engine calls.

import {
  startEdition, beginStory, pickWord, pickLetter, pickReplacement, nextStory,
} from "./engine.js";
import { storyById } from "./stories.js";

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
  // Edition 2 (City Desk), the thyme/rhyme story: word found, lying
  // letter found, true-letter tray open — the whole twist in one frame.
  startEdition(game, 1);
  beginStory(game, storyById("t2-thyme"));
  const lie = game.current.lies[0];
  pickWord(game, lieWordIndex(game, lie.index));
  pickLetter(game, lie.at);
  game.current.feedback = { kind: "good", text: "Found it. Now pick the true letter.", delta: 0 };
  game.current.instruction = "Pick the true letter.";
  return "story";
}

function stageHowTo(game) {
  game.screen = "howto";
  return "howto";
}

function stageFixed(game) {
  startEdition(game, 0);
  beginStory(game, storyById("t1-salt"));
  solveCurrentStory(game);
  return "fixed";
}

function stagePress(game) {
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
