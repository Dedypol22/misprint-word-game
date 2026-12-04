// main.js — boot and wiring for MISPRINT! v3.
// Reads ?shot= / ?seed=, loads the pressroom save, binds input to
// the engine, re-renders on every state change, persists the save
// after each move, plays the pressroom sounds, and runs the 250ms
// tick that drives Deadline stories and the Speed Press clock.

import {
  createGame, startEdition, startDaily, startSpeed, pickWord,
  pickLetter, pickReplacement, useHint, nextStory, goFront, goHowTo,
  goPressroom, moveFocus, confirmFocus, tickTimer, buyUpgrade,
} from "./engine.js";
import { renderApp } from "./render.js";
import { bindInput } from "./input.js";
import { stageShot } from "./shots.js";
import { loadSave, storeSave, resetSave } from "./save.js";
import { setMuted, playStamp, playFlip, playGood, playBad, playUnmask } from "./audio.js";

const root = document.getElementById("app");
const params = new URLSearchParams(window.location.search);
const seedParam = params.get("seed");
const seed = seedParam != null && seedParam !== "" ? Number(seedParam) : Math.floor(Math.random() * 1000000000);
const shot = params.get("shot");

const save = loadSave();
const game = createGame(Number.isFinite(seed) ? seed : 7, save);
const ui = { shotMode: !!shot };
setMuted(save.muted);

if (shot) {
  document.body.classList.add("shot-mode");
  stageShot(shot, game);
}

function persist() {
  if (!ui.shotMode) storeSave(game.save);
}

function update() {
  renderApp(root, game);
  persist();
}

function soundFor(before, after) {
  if (ui.shotMode) return;
  if (after.screen === "fixed" && before.screen !== "fixed") {
    if (after.current && after.current.held) playBad();
    else playStamp();
    return;
  }
  if (after.screen === "press" && before.screen !== "press") {
    if (after.lastResult && after.lastResult.unmasked) playUnmask();
    else playGood();
    return;
  }
  const fb = after.current && after.current.feedback;
  const prevFb = before.current && before.current.feedback;
  if (fb && fb !== prevFb) {
    if (fb.kind === "good") playGood();
    else if (fb.kind === "bad" || fb.kind === "decoy") playBad();
    else playFlip();
  }
}

function act(fn) {
  const before = { screen: game.screen, current: game.current ? { feedback: game.current.feedback } : null };
  fn();
  soundFor(before, game);
  update();
}

const handlers = {
  onWord(i) { act(() => pickWord(game, i)); },
  onLetter(i) { act(() => pickLetter(game, i)); },
  onReplacement(letter) { act(() => pickReplacement(game, letter)); },
  onHint() { act(() => useHint(game)); },
  onNext() { act(() => nextStory(game)); },
  onFront() { act(() => goFront(game)); },
  onHowTo() { act(() => goHowTo(game)); },
  onPressroom(tab) { act(() => goPressroom(game, tab)); },
  onBuy(id) {
    const result = buyUpgrade(game, id);
    if (result.ok) playGood();
    else playBad();
    update();
  },
  onStartEdition(i) { act(() => startEdition(game, i)); },
  onDaily() { act(() => startDaily(game)); },
  onSpeed() { act(() => startSpeed(game)); },
  onMute() {
    game.save.muted = !game.save.muted;
    setMuted(game.save.muted);
    update();
  },
  onResetSave() {
    game.save = resetSave();
    setMuted(game.save.muted);
    update();
  },
  onMove(dir) { moveFocus(game, dir); update(); },
  onConfirm() { act(() => confirmFocus(game)); },
  onEscape() { act(() => goFront(game)); },
  onHintKey() {
    if (game.screen !== "story") return false;
    if (game.current && game.current.phase === "replacement") return false;
    act(() => useHint(game));
    return true;
  },
  onNextKey() {
    if (game.screen !== "fixed") return false;
    act(() => nextStory(game));
    return true;
  },
  onTypeLetter(letter) {
    if (game.screen !== "story" || !game.current || game.current.phase !== "replacement") return false;
    act(() => pickReplacement(game, letter));
    return true;
  },
};

bindInput(root, handlers);
update();

// The press clock: a 250ms tick that advances Deadline stories and
// the Speed Press run. Shot staging disables it entirely so the
// hand-in screenshots stay deterministic.
let tickAccumulator = 0;
setInterval(() => {
  if (ui.shotMode) return;
  const cur = game.current;
  const timedStory = game.screen === "story" && cur && cur.timed && cur.phase !== "done";
  const speedRun = game.mode === "speed" && game.speed && !game.speed.over && (game.screen === "story" || game.screen === "fixed");
  if (!timedStory && !speedRun) {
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
