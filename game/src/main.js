// main.js — boot and wiring for MISPRINT!
// Job: read ?shot= / ?seed=, create the game, bind input to the engine,
// re-render on every state change, and run the 250ms Deadline timer tick.

import {
  createGame, startEdition, startExtra, pickWord, pickLetter,
  pickReplacement, useHint, nextStory, goFront, goHowTo,
  moveFocus, confirmFocus, tickTimer,
} from "./engine.js";
import { renderApp } from "./render.js";
import { bindInput } from "./input.js";
import { stageShot } from "./shots.js";

const root = document.getElementById("app");
const params = new URLSearchParams(window.location.search);
const seedParam = params.get("seed");
const seed = seedParam != null && seedParam !== "" ? Number(seedParam) : Math.floor(Math.random() * 1000000000);
const shot = params.get("shot");

const game = createGame(Number.isFinite(seed) ? seed : 7);
const ui = { shotMode: !!shot };

if (shot) {
  document.body.classList.add("shot-mode");
  stageShot(shot, game);
}

function update() {
  renderApp(root, game, ui);
}

const handlers = {
  onWord(i) { pickWord(game, i); update(); },
  onLetter(i) { pickLetter(game, i); update(); },
  onReplacement(letter) { pickReplacement(game, letter); update(); },
  onHint() { useHint(game); update(); },
  onNext() { nextStory(game); update(); },
  onFront() { goFront(game); update(); },
  onHowTo() { goHowTo(game); update(); },
  onExtra() { startExtra(game); update(); },
  onStartEdition(i) { startEdition(game, i); update(); },
  onMove(dir) { moveFocus(game, dir); update(); },
  onConfirm() { confirmFocus(game); update(); },
  onEscape() { goFront(game); update(); },
  onHintKey() {
    if (game.screen !== "story") return false;
    if (game.current && game.current.phase === "replacement") return false;
    useHint(game); update();
    return true;
  },
  onNextKey() {
    if (game.screen !== "fixed") return false;
    nextStory(game); update();
    return true;
  },
  onTypeLetter(letter) {
    if (game.screen !== "story" || !game.current || game.current.phase !== "replacement") return false;
    pickReplacement(game, letter); update();
    return true;
  },
};

bindInput(root, handlers);
update();

// Deadline timer: a 250ms tick that only advances (and re-renders) while a
// timed story is on screen. Shot staging disables it entirely.
let tickAccumulator = 0;
setInterval(() => {
  if (ui.shotMode) return;
  const cur = game.current;
  if (game.screen !== "story" || !cur || !cur.timed || cur.phase === "done") {
    tickAccumulator = 0;
    return;
  }
  tickAccumulator += 250;
  if (tickAccumulator >= 1000) {
    tickAccumulator -= 1000;
    tickTimer(game, 1);
    update();
  }
}, 250);

// Exposed for debugging and screenshot tooling; the game never reads it.
window.__misprint = { game, handlers };
