// render.js — all DOM painting for MISPRINT!
// Job: turn engine state into broadsheet newspaper HTML: a front page
// that sells the one-letter twist in a glance, story screens with a
// saboteur clue row in the HUD, and a press finale that unmasks the
// saboteur. It never changes game state; clicks are reported through
// data-action attributes that input.js forwards to the engine.

import { EDITIONS, STORIES } from "./stories.js";
import { SCORE, RUSH, displayInk, editionOf, clueProgress, rushStreakBonus } from "./engine.js";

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
  const streak = game.isRush && game.rush ? game.rush.streak : game.streak;
  const dim = streak ? "" : " streak-dim";
  return `<span class="streak${dim}" title="Perfect streak">
    <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4-3 5-3 8a3 3 0 0 0 6 0c0-1-.5-2-.5-2s3 1.5 3 5a5.5 5.5 0 0 1-11 0c0-5 4-6 5.5-11z" fill="currentColor"/></svg>
    Streak ×${streak}
  </span>`;
}

function clueTiles(letters, total, freshIndex) {
  const tiles = [];
  for (let i = 0; i < total; i++) {
    const letter = letters[i];
    const cls = letter ? "clue-tile clue-found" : "clue-tile clue-blank";
    const fresh = letter && i === freshIndex ? " clue-fresh" : "";
    tiles.push(`<span class="${cls}${fresh}" aria-label="${letter ? `Clue letter ${letter}` : "Clue not found yet"}">${letter || "?"}</span>`);
  }
  return tiles.join("");
}

function clueRow(game, freshIndex) {
  if (game.isExtra || !editionOf(game)) return "";
  const progress = clueProgress(game);
  return `<div class="clue-row" aria-label="Saboteur clue letters">
    <span class="hud-label">Saboteur</span>
    <span class="clue-tiles">${clueTiles(progress.letters, progress.total, freshIndex == null ? -1 : freshIndex)}</span>
    <span class="clue-count">${progress.found} of ${progress.total} clues</span>
  </div>`;
}

function rushHud(game) {
  const cur = game.current;
  const rush = game.rush;
  const inkPct = cur ? Math.max(0, Math.min(100, (cur.inkStory / cur.baseInk) * 100)) : 100;
  const inkLow = inkPct <= 30 ? " ink-low" : "";
  const timePct = Math.max(0, Math.min(100, (rush.timeLeft / RUSH.DURATION) * 100));
  const urgent = rush.timeLeft <= 10 ? " rush-urgent" : "";
  const nextBonus = rushStreakBonus(rush.streak);
  return `<div class="hud hud-rush">
    <div class="hud-cell"><span class="hud-label">Mode</span><span class="hud-value rush-mode">DEADLINE RUSH</span></div>
    <div class="hud-cell"><span class="hud-label">Score</span><span class="hud-value rush-score">${rush.score}</span>${streakFlame(game)}</div>
    <div class="hud-cell"><span class="hud-label">Printed</span><span class="hud-value">${rush.solved}</span><span class="hud-sub">held ${rush.failed} · next perfect +${nextBonus} streak bonus</span></div>
    <div class="hud-cell ink-cell"><span class="hud-label">Story ink ${cur ? Math.max(0, cur.inkStory) : ""}</span>
      <div class="ink-meter"><div class="ink-fill${inkLow}" style="width:${inkPct}%"></div></div></div>
    <div class="rush-clock${urgent}" aria-label="Rush time left">
      <span class="rush-clock-num">${rush.timeLeft}s</span>
      <span class="rush-clock-bar"><span class="rush-clock-fill" style="width:${timePct}%"></span></span>
    </div>
  </div>`;
}

function hud(game) {
  if (game.isRush && game.rush) return rushHud(game);
  const cur = game.current;
  const ed = editionOf(game);
  const editionName = game.isExtra ? "Extra! Extra!" : ed ? ed.name : "";
  const storyLabel = game.isExtra
    ? `Story ${game.solvedCount + game.failedCount + 1} · ${game.failedCount} held`
    : `Story ${game.storyIndex + 1} of ${game.storyQueue.length}`;
  const inkPct = cur ? Math.max(0, Math.min(100, (cur.inkStory / cur.baseInk) * 100)) : 100;
  const inkLow = inkPct <= 30 ? " ink-low" : "";
  const timer = cur && cur.timed
    ? `<div class="timer" aria-label="Time left"><div class="timer-bar" style="width:${Math.max(0, (cur.timeLeft / 45) * 100)}%"></div><span class="timer-text">${cur.timeLeft}s</span></div>`
    : "";
  return `<div class="hud">
    <div class="hud-cell"><span class="hud-label">Edition</span><span class="hud-value">${esc(editionName)}</span></div>
    <div class="hud-cell"><span class="hud-label">Story</span><span class="hud-value">${esc(storyLabel)}</span></div>
    <div class="hud-cell"><span class="hud-label">Ink</span><span class="hud-value">${displayInk(game)}</span>${streakFlame(game)}</div>
    <div class="hud-cell ink-cell"><span class="hud-label">Story ink ${cur ? Math.max(0, cur.inkStory) : ""}</span>
      <div class="ink-meter"><div class="ink-fill${inkLow}" style="width:${inkPct}%"></div></div></div>
    ${timer}
  </div>
  ${clueRow(game)}`;
}

function feedbackLine(game) {
  const cur = game.current;
  if (!cur) return "";
  const f = cur.feedback;
  const icons = { good: "✓", bad: "✗", warn: "!", hint: "?", info: "›" };
  const shake = f.kind === "bad" ? " feedback-shake" : "";
  return `<div class="feedback feedback-${f.kind}${shake}" role="status">
    <span class="feedback-icon">${icons[f.kind] || "›"}</span>
    <span>${esc(f.text)}${deltaText(f.delta)}</span>
  </div>`;
}

function wordInner(game, word) {
  const cur = game.current;
  if (word.fixed && word.isLie) {
    const lie = cur.lies[word.lieIndex];
    return word.display.split("").map((ch, i) =>
      `<span class="letter-flip${i === lie.at ? " letter-true" : ""}">${esc(ch)}</span>`).join("");
  }
  return esc(word.display);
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
    ${wordInner(game, word)}${esc(word.post)}${mark}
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
    if (game.shakeLetter === i) cls.push("tile-shake");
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
  const unit = b.rush ? "pts" : "ink";
  return `<div class="ink-box">
    <div class="ink-box-title">${b.rush ? "Rush account" : "Ink account"}</div>
    ${rows}
    <div class="ink-row ink-total"><span>Story total</span><span>${b.total} ${unit}</span></div>
  </div>`;
}

function saboteurSilhouette(unmasked) {
  return `<svg class="saboteur-face${unmasked ? " saboteur-face-open" : ""}" viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="38" r="22" fill="currentColor"/>
    <path d="M14 96c4-20 18-30 36-30s32 10 36 30z" fill="currentColor"/>
    <rect x="24" y="34" width="52" height="9" rx="4.5" fill="#f6efdd"/>
    <circle cx="40" cy="38.5" r="3" fill="currentColor"/>
    <circle cx="60" cy="38.5" r="3" fill="currentColor"/>
  </svg>`;
}

function demoStrip() {
  return `<section class="demo-strip" aria-label="How the twist works">
    <div class="demo-main">
      <span class="demo-label">The twist · 1 swapped letter</span>
      <p class="demo-sentence">He wore a <span class="demo-word demo-word-lie"><span class="demo-letter demo-letter-lie">C</span>AT</span> to keep his head warm.
      <span class="demo-arrow" aria-hidden="true">→</span>
      <span class="demo-word demo-word-truth"><span class="demo-letter demo-letter-true">H</span>AT</span></p>
      <p class="demo-steps"><strong>1</strong> Tap the guilty word <strong>CAT</strong> · <strong>2</strong> Tap the lying letter <span class="demo-letter-lie">C</span> · <strong>3</strong> Print the true letter <span class="demo-letter-true">H</span></p>
    </div>
    <div class="demo-stats">
      <span><strong>${STORIES.length}</strong> stories</span>
      <span><strong>${EDITIONS.length}</strong> editions</span>
      <span><strong>5</strong> saboteurs</span>
    </div>
  </section>`;
}

function saboteurPanel(game) {
  const unmaskedNames = EDITIONS
    .filter((ed) => game.unmaskedEditions.includes(ed.id))
    .map((ed) => ed.saboteur.name);
  const progress = unmaskedNames.length
    ? `Unmasked so far: <strong>${unmaskedNames.join(" · ")}</strong> (${unmaskedNames.length} of ${EDITIONS.length}).`
    : "No saboteur unmasked yet. The press is waiting.";
  return `<section class="saboteur-panel" aria-label="The saboteur">
    <div class="saboteur-art">${saboteurSilhouette(false)}<span class="saboteur-q">?</span></div>
    <div class="saboteur-copy">
      <h2 class="saboteur-title">THE SABOTEUR</h2>
      <p>Someone is feeding lying letters into our press, one per story. Every story you print reveals <strong>one clue letter</strong> — print all five in an edition and the clues spell the saboteur's name.</p>
      <p class="saboteur-progress">${progress}</p>
    </div>
  </section>`;
}

function rushBanner(game) {
  const best = game.bestRush
    ? `Best rush: <strong>${game.bestRush.score}</strong> · grade <strong>${game.bestRush.grade}</strong> — beat it.`
    : `No rush score yet — set the first mark. Grade S needs ${RUSH.GRADE_S}.`;
  return `<section class="rush-banner" aria-label="Deadline Rush mode">
    <div class="rush-banner-copy">
      <span class="rush-banner-kicker">New · 60-second mode</span>
      <p class="rush-banner-line"><strong>DEADLINE RUSH</strong> — fix as many lying letters as you can before the presses stop. Perfect fixes earn speed + streak bonuses and buy <strong>+2s</strong>; a held story costs <strong>−3s</strong>.</p>
      <p class="rush-banner-best">${best}</p>
    </div>
    <button type="button" class="btn btn-rush" data-action="rush">Start Deadline Rush · 60s</button>
  </section>`;
}

export function paintFrontPage(root, game, ui) {
  const editionCards = EDITIONS.map((ed, i) => {
    const best = game.bestGrades[ed.id];
    const done = game.completedEditions.includes(ed.id);
    const unmasked = game.unmaskedEditions.includes(ed.id);
    const status = done ? "✓ PRINTED" : "OPEN";
    const saboteurLine = unmasked
      ? `Saboteur: <strong>${ed.saboteur.name}</strong> — unmasked`
      : "Saboteur: ??? — 5 clues to find";
    return `<button type="button" class="edition-card" data-action="start-edition" data-index="${i}" aria-label="Start ${esc(ed.name)}">
      <span class="edition-card-top"><span class="edition-name">${i + 1}. ${esc(ed.name)}</span><span class="edition-status${done ? " edition-status-done" : ""}">${status}</span></span>
      <span class="edition-meta">${ed.stories} stories · ${esc(ed.difficulty)} · Pass ${ed.passInk} ink${best ? ` · Best <strong class="edition-best">${best}</strong>` : ""}</span>
      <span class="edition-saboteur">${saboteurLine}</span>
    </button>`;
  }).join("");

  root.innerHTML = `<main class="page page-front">
    <header class="masthead">
      <div class="masthead-top"><span>Vol. I · No. 1</span><span>Price: one sharp eye</span></div>
      <div class="masthead-rule"></div>
      <h1 class="title">THE DAILY MISPRINT</h1>
      <div class="tagline">Every word is spelled right. One letter is lying.</div>
      <div class="masthead-rule"></div>
    </header>
    ${demoStrip()}
    ${rushBanner(game)}
    <section class="front-grid">
      <div class="front-main">
        ${saboteurPanel(game)}
        <div class="front-actions">
          <button type="button" class="btn btn-primary" data-action="start-edition" data-index="0">Start Edition 1</button>
          <button type="button" class="btn" data-action="howto">How to play</button>
          <button type="button" class="btn btn-gold" data-action="extra">Extra! Extra! (endless)</button>
        </div>
        <p class="front-note">Keyboard: ← → move · Enter select · A–Z type the true letter · H hint · N next · Esc front page.</p>
      </div>
      <aside class="front-side">
        <h2 class="side-title">Today's editions — tap to play</h2>
        ${editionCards}
      </aside>
    </section>
  </main>`;
}

export function paintHowTo(root, game, ui) {
  root.innerHTML = `<main class="page page-howto">
    ${mastheadSmall()}
    <h2 class="screen-title">How to play — learn it in 10 seconds</h2>
    <p class="howto-lede">Every word is spelled right. <strong>One letter is lying</strong> — swapped for another, turning a word into a different real word that breaks the meaning. Spellcheck can't find it. Only reading can.</p>
    <div class="howto-steps">
      <div class="howto-step">
        <span class="howto-num">1</span>
        <h3>Tap the guilty word</h3>
        <p>Read the story. Tap the word that doesn't belong.</p>
        <p class="howto-example">He wore a <span class="example-lie">CAT</span> to keep his head warm.</p>
        <p class="cost">Wrong word ${SCORE.WRONG_WORD} ink — innocent words stay marked ✓ cleared.</p>
      </div>
      <div class="howto-step">
        <span class="howto-num">2</span>
        <h3>Tap the lying letter</h3>
        <p>The word opens into letter tiles. Tap the one letter that's lying.</p>
        <p class="howto-example"><span class="howto-tile howto-tile-lie">C</span><span class="howto-tile">A</span><span class="howto-tile">T</span></p>
        <p class="cost">Wrong letter ${SCORE.WRONG_LETTER} ink.</p>
      </div>
      <div class="howto-step">
        <span class="howto-num">3</span>
        <h3>Print the true letter</h3>
        <p>Pick from the tray — or just type it. The story slams FIXED and prints.</p>
        <p class="howto-example"><span class="howto-tile howto-tile-true">H</span><span class="howto-tile">A</span><span class="howto-tile">T</span> <span class="stamp stamp-mini">FIXED ✓</span></p>
        <p class="cost">Wrong pick ${SCORE.WRONG_REPLACEMENT} ink · Hint −15 (half, then first letter).</p>
      </div>
    </div>
    <div class="howto-cols">
      <div class="rules-box">
        <h3>Editions &amp; the saboteur</h3>
        <ul>
          <li>5 editions × 5 stories. Each printed story reveals <strong>one clue letter</strong> — five clues spell the saboteur's name, unmasked at press time.</li>
          <li>100 ink a story (140 in Double Trouble). Perfect = +20 “Clean copy!” + streak bonus. Pass at 320 ink (450 in Double Trouble); grades S–D.</li>
          <li>Deadline: 45s a story. Decoy Edition: one odd-but-true word (picking it −5). Extra! Extra! is endless — three held stories end it.</li>
        </ul>
      </div>
      <div class="rules-box rules-rush">
        <h3>Deadline Rush · 60 seconds</h3>
        <ul>
          <li>Stories back to back against one clock. Perfect fix: <strong>100 + speed bonus (up to +30) + streak bonus (+20 per streak step, up to +100)</strong> and <strong>+2s</strong> on the clock.</li>
          <li>Messy fix: keep your leftover ink + half the speed bonus, streak resets. Held story: <strong>−3s</strong>.</li>
          <li>Grades: S ≥ ${RUSH.GRADE_S} · A ≥ ${RUSH.GRADE_A} · B ≥ ${RUSH.GRADE_B} · C ≥ ${RUSH.GRADE_C}.</li>
        </ul>
      </div>
    </div>
    <p class="keys-note">Mouse / touch, or keyboard: ← → move · Enter select · A–Z type the true letter · H hint · N next · Esc front page.</p>
    <div class="front-actions howto-actions">
      <button type="button" class="btn btn-primary" data-action="start-edition" data-index="0">Start Edition 1</button>
      <button type="button" class="btn btn-rush" data-action="rush">Deadline Rush · 60s</button>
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

function clueBanner(game) {
  if (game.isExtra || !editionOf(game)) return "";
  const b = game.lastBreakdown;
  if (b && b.failed) {
    return `<div class="clue-banner clue-banner-held">No clue from this story — it was held. The saboteur keeps one letter hidden.</div>`;
  }
  const clue = game.lastClue;
  if (!clue) return "";
  const progress = clueProgress(game);
  return `<div class="clue-banner">
    <span class="clue-banner-text">Clue letter unlocked: <strong>${clue.letter}</strong> — saboteur ${progress.found} of ${progress.total}</span>
    <span class="clue-tiles">${clueTiles(progress.letters, progress.total, clue.position)}</span>
  </div>`;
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
    <div class="stamp-row"><span class="stamp stamp-slam">${failed ? "HELD" : "FIXED ✓"}</span></div>
    ${clueBanner(game)}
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

export function paintRushFixed(root, game, ui) {
  const cur = game.current;
  const b = game.lastBreakdown;
  const rush = game.rush;
  const failed = b && b.failed;
  const headline = failed ? "HELD — CLOCK −3s" : `PRINTED! +${b ? b.total : 0}`;
  const sub = failed
    ? "Read the gloss, shake it off — the next story is already on the press."
    : (b && b.perfect ? "Perfect fix — speed and streak bonuses banked, clock +2s." : "Printed, but messy — the streak resets. Next story, clean.");
  root.innerHTML = `<main class="page">
    ${mastheadSmall()}
    ${hud(game)}
    <div class="fixed-head">
      <h2 class="screen-title">${headline}</h2>
      <p class="fixed-sub">${sub}</p>
    </div>
    <section class="sentence sentence-fixed" aria-label="Fixed story sentence">${sentenceHtml(game)}</section>
    <div class="stamp-row"><span class="stamp stamp-slam">${failed ? "HELD" : "FIXED ✓"}</span></div>
    <div class="fixed-grid">
      <div>${glossCards(game)}</div>
      <div>${breakdownHtml(game)}</div>
    </div>
    <div class="front-actions">
      <button type="button" class="btn btn-rush" data-action="next">Next story · N (${rush.timeLeft}s left)</button>
      <button type="button" class="btn btn-quiet" data-action="front">Quit rush · Esc</button>
    </div>
    <p class="keys-note">The clock keeps running — the next story deals itself in a moment.</p>
  </main>`;
}

export function paintRushEnd(root, game, ui) {
  const result = game.lastResult || { score: 0, grade: "D", solved: 0, failed: 0, perfects: 0, bestStreak: 0, unfinished: 0, best: null };
  const verdict = result.grade === "S"
    ? "Stop the presses — a flawless rush. The saboteurs never stood a chance."
    : result.grade === "A" || result.grade === "B"
      ? "A sharp rush. One cleaner streak and that S is yours."
      : "The presses stop here. Read faster, fix cleaner — the streak is where the ink is.";
  const bestLine = result.newBest
    ? `<p class="rush-best-line">New best rush: <strong>${result.score}</strong> · grade <strong>${result.grade}</strong></p>`
    : (result.best ? `<p class="rush-best-line">Best rush: <strong>${result.best.score}</strong> · grade <strong>${result.best.grade}</strong></p>` : "");
  root.innerHTML = `<main class="page">
    ${mastheadSmall()}
    <div class="press-card rush-end-card">
      <div class="press-grade" aria-label="Grade ${result.grade}">${result.grade}</div>
      <h2 class="screen-title">DEADLINE RUSH — PRESSES STOP</h2>
      <p class="press-sub">${verdict}</p>
      <div class="stamp-row"><span class="stamp stamp-slam">${result.grade === "S" ? "STOP PRESS!" : "TIME!"}</span></div>
      <div class="press-stats">
        <div><span class="hud-label">Score</span><strong>${result.score}</strong></div>
        <div><span class="hud-label">Printed</span><strong>${result.solved}</strong></div>
        <div><span class="hud-label">Perfect</span><strong>${result.perfects}</strong></div>
        <div><span class="hud-label">Best streak</span><strong>×${result.bestStreak}</strong></div>
        <div><span class="hud-label">Held</span><strong>${result.failed}</strong></div>
      </div>
      ${bestLine}
      <p class="rush-grades-line">Grades: S ≥ ${RUSH.GRADE_S} · A ≥ ${RUSH.GRADE_A} · B ≥ ${RUSH.GRADE_B} · C ≥ ${RUSH.GRADE_C} · Perfect fix = 100 + speed (≤+30) + streak (≤+100) and +2s</p>
    </div>
    <div class="front-actions">
      <button type="button" class="btn btn-rush" data-action="rush">Rush again · 60s</button>
      <button type="button" class="btn btn-primary" data-action="start-edition" data-index="0">Play Edition 1</button>
      <button type="button" class="btn btn-quiet" data-action="front">Front page</button>
    </div>
  </main>`;
}

function unmaskBlock(game, result) {
  if (result.isExtra || !result.saboteur) return "";
  const sab = result.saboteur;
  if (result.unmasked) {
    const nameTiles = sab.name.split("").map((ch) => `<span class="clue-tile clue-found clue-big">${ch}</span>`).join("");
    return `<div class="unmask unmask-open">
      <div class="unmask-art">${saboteurSilhouette(true)}</div>
      <div class="unmask-copy">
        <div class="unmask-kicker">The five clues spell</div>
        <div class="clue-tiles unmask-name">${nameTiles}</div>
        <p class="unmask-line"><strong>${sab.name}</strong>, ${esc(sab.role)}.</p>
        <p class="unmask-closing">${esc(sab.closing)}</p>
      </div>
      <span class="stamp stamp-slam unmask-stamp">SABOTEUR UNMASKED</span>
    </div>`;
  }
  const found = result.clues.filter(Boolean).length;
  return `<div class="unmask">
    <div class="unmask-art">${saboteurSilhouette(false)}<span class="saboteur-q">?</span></div>
    <div class="unmask-copy">
      <div class="unmask-kicker">The saboteur is still hiding</div>
      <div class="clue-tiles unmask-name">${clueTiles(result.clues, result.clues.length, -1)}</div>
      <p class="unmask-closing">Only ${found} of ${result.clues.length} clues printed. Print every story in this edition to unmask the saboteur.</p>
    </div>
    <span class="stamp stamp-slam unmask-stamp unmask-stamp-held">STILL AT LARGE</span>
  </div>`;
}

export function paintPress(root, game, ui) {
  const result = game.lastResult || { ink: displayInk(game), maxInk: 0, grade: "—", passed: false, perfects: game.perfects, solved: game.solvedCount, failed: game.failedCount, isExtra: game.isExtra, unmasked: false, clues: [], saboteur: null };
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
      ${unmaskBlock(game, result)}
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
  const result = game.lastResult || { unmasked: false, clues: [], saboteur: null, isExtra: false };
  const gradeRows = EDITIONS.map((ed) => {
    const unmasked = game.unmaskedEditions.includes(ed.id);
    return `<div class="complete-row"><span>${esc(ed.name)}${unmasked ? ` · <span class="complete-saboteur">${ed.saboteur.name} unmasked</span>` : ""}</span><strong>${game.bestGrades[ed.id] || "—"}</strong></div>`;
  }).join("");
  root.innerHTML = `<main class="page">
    ${mastheadSmall()}
    <div class="press-card complete-card">
      <div class="complete-kicker">The Decoy Edition goes to press</div>
      <h2 class="screen-title">Editor-in-Chief!</h2>
      <p class="press-sub">No lying letter survives your desk. Total ink earned: <strong>${game.totalInk}</strong>.</p>
      ${unmaskBlock(game, result)}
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
    case "rush-fixed": paintRushFixed(root, game, ui); break;
    case "rush-end": paintRushEnd(root, game, ui); break;
    case "press": paintPress(root, game, ui); break;
    case "complete": paintComplete(root, game, ui); break;
    default: paintFrontPage(root, game, ui); break;
  }
  // Newspaper page-turn: animate only when the screen or story changes,
  // not on every click inside one story.
  const key = `${game.screen}:${game.editionIndex}:${game.isExtra}:${game.isRush}:${game.storyIndex}:${game.solvedCount + game.failedCount}`;
  const page = root.querySelector(".page");
  if (page && ui && ui.lastPageKey !== key) page.classList.add("page-enter");
  if (ui) ui.lastPageKey = key;
}
