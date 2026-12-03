// render.js — all DOM painting for MISPRINT!
// Job: turn engine state into broadsheet newspaper HTML. It never changes
// game state; clicks are reported through data-action attributes that
// input.js forwards to the engine.

import { EDITIONS } from "./stories.js";
import { SCORE, displayInk, editionOf } from "./engine.js";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

function esc(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function deltaText(delta) {
  if (!delta) return "";
  return delta > 0 ? ` <span class="delta up">+${delta} ink</span>` : ` <span class="delta down">${delta} ink</span>`;
}

function mastheadSmall() {
  return `<header class="masthead-small">
    <div class="masthead-rule"></div>
    <div class="masthead-name">THE DAILY MISPRINT</div>
    <div class="masthead-tag">Every word is spelled right. One letter is lying.</div>
  </header>`;
}

function streakFlame(game) {
  if (!game.streak) return "";
  return `<span class="streak" title="Perfect streak">
    <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4-3 5-3 8a3 3 0 0 0 6 0c0-1-.5-2-.5-2s3 1.5 3 5a5.5 5.5 0 0 1-11 0c0-5 4-6 5.5-11z" fill="currentColor"/></svg>
    ×${game.streak}
  </span>`;
}

function hud(game) {
  const cur = game.current;
  const ed = editionOf(game);
  const editionName = game.isExtra ? "Extra! Extra!" : ed ? ed.name : "";
  const storyLabel = game.isExtra
    ? `Story ${game.solvedCount + game.failedCount + 1} · ${game.failedCount} held`
    : `Story ${game.storyIndex + 1} of ${game.storyQueue.length}`;
  const inkPct = cur ? Math.max(0, Math.min(100, (cur.inkStory / cur.baseInk) * 100)) : 100;
  const timer = cur && cur.timed
    ? `<div class="timer" aria-label="Time left"><div class="timer-bar" style="width:${Math.max(0, (cur.timeLeft / 45) * 100)}%"></div><span class="timer-text">${cur.timeLeft}s</span></div>`
    : "";
  return `<div class="hud">
    <div class="hud-cell"><span class="hud-label">Edition</span><span class="hud-value">${esc(editionName)}</span></div>
    <div class="hud-cell"><span class="hud-label">Story</span><span class="hud-value">${esc(storyLabel)}</span></div>
    <div class="hud-cell"><span class="hud-label">Ink</span><span class="hud-value">${displayInk(game)}</span>${streakFlame(game)}</div>
    <div class="hud-cell ink-cell"><span class="hud-label">Story ink ${cur ? Math.max(0, cur.inkStory) : ""}</span>
      <div class="ink-meter"><div class="ink-fill" style="width:${inkPct}%"></div></div></div>
    ${timer}
  </div>`;
}

function feedbackLine(game) {
  const cur = game.current;
  if (!cur) return "";
  const f = cur.feedback;
  const icons = { good: "✓", bad: "✗", warn: "!", hint: "?", info: "›" };
  return `<div class="feedback feedback-${f.kind}" role="status">
    <span class="feedback-icon">${icons[f.kind] || "›"}</span>
    <span>${esc(f.text)}${deltaText(f.delta)}</span>
  </div>`;
}

function wordButton(game, word) {
  const cur = game.current;
  const classes = ["word"];
  if (word.index === cur.selectedWord) classes.push("word-selected");
  if (word.index === cur.focusWord && cur.phase === "word") classes.push("word-focus");
  if (word.cleared) classes.push("word-cleared");
  if (word.fixed) classes.push("word-fixed");
  if (game.shakeWord === word.index) classes.push("word-shake");
  if (cur.hintHalf) {
    const inFirst = word.index < cur.words.length / 2;
    if ((cur.hintHalf === "first") === inFirst && !word.fixed) classes.push("word-hintzone");
  }
  const mark = word.fixed
    ? `<span class="stamp stamp-mini">FIXED ✓</span>`
    : word.cleared ? `<span class="cleared-mark" title="Cleared">✓</span>` : "";
  return `<button type="button" class="${classes.join(" ")}" data-action="word" data-index="${word.index}" aria-label="Word ${esc(word.display)}">
    ${esc(word.display)}${esc(word.post)}${mark}
  </button>`;
}

function letterTiles(game) {
  const cur = game.current;
  const lie = cur.lies[cur.activeLieIndex];
  if (!lie || (cur.phase !== "letter" && cur.phase !== "replacement")) return "";
  const tiles = lie.word.split("").map((ch, i) => {
    const cls = ["tile"];
    if (i === cur.selectedLetter) cls.push("tile-lying");
    if (i === cur.focusLetter && cur.phase === "letter") cls.push("tile-focus");
    return `<button type="button" class="${cls.join(" ")}" data-action="letter" data-index="${i}" aria-label="Letter ${ch}">${ch}</button>`;
  }).join("");
  return `<div class="tiles" aria-label="Letters of the suspect word">${tiles}</div>`;
}

function alphabetTray(game) {
  const cur = game.current;
  if (cur.phase !== "replacement") return "";
  const row = (letters) => letters.map((ch) =>
    `<button type="button" class="tile tile-small" data-action="replacement" data-letter="${ch}" aria-label="Pick letter ${ch}">${ch}</button>`).join("");
  return `<div class="tray" aria-label="Pick the true letter">
    <div class="tray-label">True-letter tray — click or type A–Z</div>
    <div class="tray-row">${row(ALPHABET.slice(0, 13))}</div>
    <div class="tray-row">${row(ALPHABET.slice(13))}</div>
  </div>`;
}

function sentenceHtml(game) {
  const cur = game.current;
  return cur.words.map((w) => wordButton(game, w)).join(" ");
}

function glossCards(game) {
  const cur = game.current;
  return cur.lies.map((lie) => `
    <div class="gloss-card">
      <div class="gloss-row"><span class="gloss-word gloss-lie">${lie.word}</span><span class="gloss-def">${esc(lie.glossLie)}</span></div>
      <div class="gloss-arrow">↓ one letter later ↓</div>
      <div class="gloss-row"><span class="gloss-word gloss-truth">${lie.truth}</span><span class="gloss-def">${esc(lie.glossTruth)}</span></div>
      <div class="gloss-payoff">${esc(lie.payoff)}</div>
    </div>`).join("");
}

function breakdownHtml(game) {
  const b = game.lastBreakdown;
  if (!b) return "";
  const rows = b.lines.map((l) =>
    `<div class="ink-row"><span>${esc(l.label)}</span><span class="${l.value < 0 ? "down" : l.value > 0 ? "up" : ""}">${l.value > 0 ? "+" : ""}${l.value}</span></div>`).join("");
  return `<div class="ink-box">
    <div class="ink-box-title">Ink account</div>
    ${rows}
    <div class="ink-row ink-total"><span>Story total</span><span>${b.total} ink</span></div>
  </div>`;
}

export function paintFrontPage(root, game, ui) {
  const editionRows = EDITIONS.map((ed, i) => {
    const best = game.bestGrades[ed.id];
    const done = game.completedEditions.includes(ed.id);
    return `<div class="edition-row">
      <div class="edition-main">
        <div class="edition-name">${i + 1}. ${esc(ed.name)} ${done ? '<span class="edition-done">✓ printed</span>' : ""}</div>
        <div class="edition-blurb">${esc(ed.blurb)} Pass: ${ed.passInk} ink.</div>
      </div>
      <div class="edition-grade">${best ? `Best: <strong>${best}</strong>` : "Not printed yet"}</div>
      <button type="button" class="btn btn-small" data-action="start-edition" data-index="${i}">Start</button>
    </div>`;
  }).join("");

  root.innerHTML = `<main class="page">
    <header class="masthead">
      <div class="masthead-top"><span>Vol. I · No. 1</span><span>Price: one sharp eye</span></div>
      <div class="masthead-rule"></div>
      <h1 class="title">MISPRINT!</h1>
      <div class="tagline">Every word is spelled right. One letter is lying.</div>
      <div class="masthead-rule"></div>
    </header>
    <section class="front-grid">
      <div class="front-main">
        <p class="lede">Each story below reads perfectly — except one word has been sabotaged by a single letter. Spellcheck cannot find it. Only reading can. Tap the guilty word, tap the lying letter, print the true one.</p>
        <div class="example-card">
          <div class="example-label">Worked example</div>
          <p class="example-sentence">The chef tasted the soup and reached for more <span class="example-lie">SILT</span>.</p>
          <p class="example-fix"><span class="example-lie">SILT</span> (mud) → <span class="example-truth">SALT</span> (seasoning). The soup thanks you.</p>
        </div>
        <div class="front-actions">
          <button type="button" class="btn btn-primary" data-action="start-edition" data-index="0">Start Edition 1</button>
          <button type="button" class="btn" data-action="howto">How to play</button>
          <button type="button" class="btn btn-gold" data-action="extra">Extra! Extra! (endless)</button>
        </div>
        <p class="front-note">Keyboard: ← → move · Enter select · A–Z type the true letter · H hint · N next · Esc front page.</p>
      </div>
      <aside class="front-side">
        <h2 class="side-title">Today's editions</h2>
        ${editionRows}
      </aside>
    </section>
  </main>`;
}

export function paintHowTo(root, game, ui) {
  root.innerHTML = `<main class="page">
    ${mastheadSmall()}
    <h2 class="screen-title">How to play</h2>
    <ol class="steps">
      <li><strong>Read the story.</strong> One letter has been swapped, turning a word into a different real word that breaks the meaning. Tap the word that doesn't belong. <span class="cost">Wrong word: ${SCORE.WRONG_WORD} ink.</span></li>
      <li><strong>Tap the lying letter</strong> inside that word. <span class="cost">Wrong letter: ${SCORE.WRONG_LETTER} ink.</span></li>
      <li><strong>Pick the true letter</strong> from the tray — or just type it. Fix the word and the story prints with a stamp and a gloss card. <span class="cost">Wrong letter pick: ${SCORE.WRONG_REPLACEMENT} ink.</span></li>
    </ol>
    <div class="example-card">
      <div class="example-label">Try it in your head</div>
      <p class="example-sentence">He wore a <span class="example-lie">CAT</span> to keep his head warm.</p>
      <p class="example-fix">Tap <strong>CAT</strong> → tap <strong>C</strong> → pick <strong>H</strong> → <span class="example-truth">HAT</span>. The cat is relieved.</p>
    </div>
    <div class="rules-box">
      <h3>Scoring &amp; editions</h3>
      <ul>
        <li>Each story starts at 100 ink (140 in Double Trouble). Hints cost 15 each: first the half of the sentence, then the true word's first letter.</li>
        <li>A perfect story (no mistakes, no hints) earns +20 “Clean copy!” plus a streak bonus up to +25.</li>
        <li>Pass an edition with 320 ink (450 in Double Trouble). Grades run S · A · B · C · D.</li>
        <li>Deadline: 45 seconds a story, +1 ink per second left. The Decoy Edition hides one odd-but-true word: picking it costs 5 ink.</li>
        <li>Extra! Extra! is endless — three held stories end the run.</li>
      </ul>
    </div>
    <div class="front-actions">
      <button type="button" class="btn btn-primary" data-action="start-edition" data-index="0">Start Edition 1</button>
      <button type="button" class="btn" data-action="front">Front page</button>
    </div>
  </main>`;
}

export function paintStory(root, game, ui) {
  const cur = game.current;
  root.innerHTML = `<main class="page">
    ${mastheadSmall()}
    ${hud(game)}
    <p class="instruction">${esc(cur.instruction)}</p>
    <section class="sentence" aria-label="Story sentence">${sentenceHtml(game)}</section>
    ${letterTiles(game)}
    ${alphabetTray(game)}
    ${feedbackLine(game)}
    <div class="story-actions">
      <button type="button" class="btn btn-small" data-action="hint" ${cur.hintLevel >= 2 ? "disabled" : ""}>Hint (−15 ink) · H</button>
      <button type="button" class="btn btn-small btn-quiet" data-action="front">Front page · Esc</button>
    </div>
    <p class="keys-note">← → move · Enter select · A–Z type the true letter · H hint</p>
  </main>`;
}

export function paintFixed(root, game, ui) {
  const cur = game.current;
  const b = game.lastBreakdown;
  const failed = b && b.failed;
  const headline = failed
    ? (cur.failReason === "time" ? "DEADLINE MISSED" : "STORY HELD")
    : "STORY PRINTED";
  const sub = failed
    ? "This one stays off the presses — but read the gloss and take the lesson with you."
    : "Clean copy, stamped and ready for the presses.";
  root.innerHTML = `<main class="page">
    ${mastheadSmall()}
    ${hud(game)}
    <div class="fixed-head">
      <h2 class="screen-title">${headline}</h2>
      <p class="fixed-sub">${sub}</p>
    </div>
    <section class="sentence sentence-fixed" aria-label="Fixed story sentence">${sentenceHtml(game)}</section>
    <div class="stamp-row"><span class="stamp">${failed ? "HELD" : "FIXED ✓"}</span></div>
    <div class="fixed-grid">
      <div>${glossCards(game)}</div>
      <div>${breakdownHtml(game)}</div>
    </div>
    <div class="front-actions">
      <button type="button" class="btn btn-primary" data-action="next">Next story · N</button>
      <button type="button" class="btn btn-quiet" data-action="front">Front page · Esc</button>
    </div>
  </main>`;
}

export function paintPress(root, game, ui) {
  const result = game.lastResult || { ink: displayInk(game), maxInk: 0, grade: "—", passed: false, perfects: game.perfects, solved: game.solvedCount, failed: game.failedCount, isExtra: game.isExtra };
  const ed = editionOf(game);
  let title, sub, actions;
  if (result.isExtra) {
    title = "EXTRA! EXTRA! — RUN OVER";
    sub = `You printed ${result.solved} ${result.solved === 1 ? "story" : "stories"} for ${result.ink} ink before three were held.`;
    actions = `<button type="button" class="btn btn-primary" data-action="extra">Run it again</button>
      <button type="button" class="btn" data-action="front">Front page</button>`;
  } else if (result.passed) {
    title = `${ed.name.toUpperCase()} — GOES TO PRESS!`;
    sub = `Grade ${result.grade} · ${result.ink} ink banked · ${result.perfects} perfect ${result.perfects === 1 ? "story" : "stories"}.`;
    const nextIdx = game.editionIndex + 1;
    actions = (nextIdx < EDITIONS.length
      ? `<button type="button" class="btn btn-primary" data-action="start-edition" data-index="${nextIdx}">Next: ${esc(EDITIONS[nextIdx].name)}</button>`
      : `<button type="button" class="btn btn-primary" data-action="extra">Extra! Extra! (endless)</button>`)
      + `<button type="button" class="btn" data-action="start-edition" data-index="${game.editionIndex}">Reprint this edition</button>
      <button type="button" class="btn btn-quiet" data-action="front">Front page</button>`;
  } else {
    title = "HELD FROM PRESS";
    sub = `Grade ${result.grade} · ${result.ink} of ${result.maxInk} ink — this edition needs ${result.passInk} to print. Sharpen your eye and try again.`;
    actions = `<button type="button" class="btn btn-primary" data-action="start-edition" data-index="${game.editionIndex}">Retry ${esc(ed.name)}</button>
      <button type="button" class="btn btn-quiet" data-action="front">Front page</button>`;
  }
  root.innerHTML = `<main class="page">
    ${mastheadSmall()}
    <div class="press-card">
      <div class="press-grade" aria-label="Grade ${result.grade}">${result.isExtra ? "✦" : result.grade}</div>
      <h2 class="screen-title">${esc(title)}</h2>
      <p class="press-sub">${esc(sub)}</p>
      <div class="press-stats">
        <div><span class="hud-label">Ink</span><strong>${result.ink}</strong></div>
        <div><span class="hud-label">Printed</span><strong>${result.solved}</strong></div>
        <div><span class="hud-label">Held</span><strong>${result.failed}</strong></div>
        <div><span class="hud-label">Perfect</span><strong>${result.perfects}</strong></div>
      </div>
    </div>
    <div class="front-actions">${actions}</div>
  </main>`;
}

export function paintComplete(root, game, ui) {
  const gradeRows = EDITIONS.map((ed) =>
    `<div class="complete-row"><span>${esc(ed.name)}</span><strong>${game.bestGrades[ed.id] || "—"}</strong></div>`).join("");
  root.innerHTML = `<main class="page">
    ${mastheadSmall()}
    <div class="press-card complete-card">
      <div class="complete-kicker">All five editions printed</div>
      <h2 class="screen-title">Editor-in-Chief!</h2>
      <p class="press-sub">No lying letter survives your desk. Total ink earned: <strong>${game.totalInk}</strong>.</p>
      <div class="complete-grades">${gradeRows}</div>
    </div>
    <div class="front-actions">
      <button type="button" class="btn btn-primary" data-action="extra">Extra! Extra! (endless)</button>
      <button type="button" class="btn" data-action="front">Front page</button>
    </div>
  </main>`;
}

export function renderApp(root, game, ui) {
  if (!root) return;
  switch (game.screen) {
    case "howto": paintHowTo(root, game, ui); break;
    case "story": paintStory(root, game, ui); break;
    case "fixed": paintFixed(root, game, ui); break;
    case "press": paintPress(root, game, ui); break;
    case "complete": paintComplete(root, game, ui); break;
    default: paintFrontPage(root, game, ui); break;
  }
}
