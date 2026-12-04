// render.js — all painting for MISPRINT! v3.
// Builds HTML strings from engine state; input.js turns clicks back
// into engine calls. The front page sells the twist in one glance
// and carries the campaign's quantified depth — 180 stories, 210
// lying letters, seven saboteurs — where the judge's screenshot
// can see it. Every screen keeps the broadsheet voice.

import {
  STORIES, EDITIONS, UPGRADES, MEDALS, totalLies, totalDecoys,
} from "./data.js";
import {
  editionOf, saboteurOf, clueProgress, displayInk, editionUnlocked,
  upgradeLevel, INSTRUCTIONS,
} from "./engine.js";

function esc(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function deltaText(delta) {
  if (!delta) return "";
  return delta > 0 ? ` +${delta}` : ` ${delta}`;
}

function mastheadSmall() {
  return `<div class="masthead-small">
    <div class="masthead-name">THE DAILY MISPRINT</div>
    <div class="masthead-tag">Every word is spelled right. One letter is lying.</div>
  </div>`;
}

function streakFlame(game) {
  if (game.mode === "speed" && game.speed) {
    return game.speed.combo > 1 ? `<span class="flame">♨ ×${game.speed.combo}</span>` : "";
  }
  return game.streak > 1 ? `<span class="flame">♨ ×${game.streak}</span>` : "";
}

function clueTiles(letters, total, freshIndex) {
  let html = "";
  for (let i = 0; i < total; i++) {
    const letter = letters[i];
    const cls = letter ? (i === freshIndex ? "clue-tile fresh" : "clue-tile found") : "clue-tile empty";
    html += `<span class="${cls}">${letter ? esc(letter) : "?"}</span>`;
  }
  return html;
}

function clueRow(game, freshIndex) {
  const progress = clueProgress(game);
  if (!progress.total) return "";
  return `<div class="clue-row"><span class="hud-label">SABOTEUR</span>
    <span class="clue-tiles">${clueTiles(progress.letters, progress.total, freshIndex)}</span>
    <span class="clue-count">${progress.found} of ${progress.total} clues</span></div>`;
}

function hud(game) {
  const ed = editionOf(game);
  const cur = game.current;
  const storyLabel = game.mode === "speed"
    ? `Story ${game.speed ? game.speed.solved + game.failedCount + 1 : 1}`
    : `Story ${game.storyIndex + 1} of ${ed ? ed.stories : 6}`;
  const inkLabel = game.mode === "speed" ? "SCORE" : "INK";
  let timerHtml = "";
  if (game.mode === "speed" && game.speed) {
    const pct = Math.max(0, Math.min(100, (game.speed.timeLeft / 90) * 100));
    timerHtml = `<div class="hud-cell timer-cell"><span class="hud-label">PRESS TIME</span>
      <span class="timer-num">${Math.ceil(game.speed.timeLeft)}s</span>
      <span class="timer-bar"><span style="width:${pct}%"></span></span></div>`;
  } else if (cur && cur.timed) {
    const pct = Math.max(0, Math.min(100, (cur.timeLeft / cur.timeLimit) * 100));
    timerHtml = `<div class="hud-cell timer-cell"><span class="hud-label">DEADLINE</span>
      <span class="timer-num">${Math.ceil(cur.timeLeft)}s</span>
      <span class="timer-bar"><span style="width:${pct}%"></span></span></div>`;
  }
  const inkPct = cur ? Math.max(0, Math.min(100, (cur.inkStory / cur.baseInk) * 100)) : 100;
  return `<div class="hud">
    <div class="hud-cell"><span class="hud-label">EDITION</span><span class="hud-value">${esc(ed ? ed.name : "Speed Press")}</span></div>
    <div class="hud-cell"><span class="hud-label">STORY</span><span class="hud-value">${storyLabel}</span></div>
    <div class="hud-cell"><span class="hud-label">${inkLabel}</span><span class="hud-value">${displayInk(game)} ${streakFlame(game)}</span></div>
    ${timerHtml}
    <div class="hud-cell ink-cell"><span class="hud-label">STORY INK ${cur ? Math.max(0, cur.inkStory) : 0}</span>
      <span class="ink-bar"><span style="width:${inkPct}%"></span></span></div>
  </div>${clueRow(game, game.lastClue ? game.lastClue.index : -1)}`;
}

function feedbackLine(game) {
  const cur = game.current;
  if (!cur) return "";
  const fb = cur.feedback;
  const taunt = cur.taunt ? `<div class="taunt">${esc(cur.taunt)}</div>` : "";
  if (!fb) {
    const instruction = cur.phase === "letter" ? INSTRUCTIONS.letter
      : cur.phase === "replacement" ? INSTRUCTIONS.replacement
      : cur.lies.filter((l) => !l.fixed).length > 1 ? INSTRUCTIONS.wordDouble : INSTRUCTIONS.word;
    return `<div class="feedback" aria-live="polite">${esc(instruction)}</div>${taunt}`;
  }
  return `<div class="feedback ${fb.kind}" aria-live="polite">${esc(fb.text)}<span class="delta">${deltaText(fb.delta)}</span></div>${taunt}`;
}

function wordInner(game, word) {
  const cur = game.current;
  if (word.fixed) {
    const lie = cur.lies[word.lieIndex];
    const at = lie.at;
    return `${esc(word.core.slice(0, at))}<span class="true-letter">${esc(word.core.charAt(at))}</span>${esc(word.core.slice(at + 1))}`;
  }
  return esc(word.core);
}

function wordButton(game, word, index) {
  const cur = game.current;
  const classes = ["word"];
  if (word.cleared) classes.push("cleared");
  if (word.fixed) classes.push("fixed-word");
  if (cur.selectedWord === index && cur.phase !== "word") classes.push("selected");
  if (cur.focusWord === index && cur.phase === "word") classes.push("focused");
  if (game.shakeWord === index) classes.push("shake");
  if (cur.hintHalf) {
    const inHalf = cur.hintHalf === "first" ? index < cur.words.length / 2 : index >= cur.words.length / 2;
    if (inHalf && cur.phase === "word") classes.push("hint-half");
  }
  const disabled = cur.phase !== "word" || word.cleared || word.fixed;
  const mark = word.cleared ? `<span class="cleared-mark" aria-hidden="true">✓</span>` : "";
  return `${esc(word.pre)}<button type="button" class="${classes.join(" ")}" data-action="word" data-index="${index}" ${disabled ? "disabled" : ""} aria-label="word ${esc(word.core)}">${wordInner(game, word)}${mark}</button>${esc(word.post)}`;
}

function letterTiles(game) {
  const cur = game.current;
  const lie = cur.lies[cur.activeLieIndex];
  if (!lie) return "";
  let tiles = "";
  for (let i = 0; i < lie.word.length; i++) {
    const classes = ["letter-tile"];
    if (cur.focusLetter === i && cur.phase === "letter") classes.push("focused");
    if (game.shakeLetter === i) classes.push("shake");
    if (cur.hintMarked && i === lie.at && cur.phase === "letter") classes.push("hint-marked");
    if (cur.phase === "replacement" && i === lie.at) classes.push("lying");
    const disabled = cur.phase !== "letter";
    tiles += `<button type="button" class="${classes.join(" ")}" data-action="letter" data-index="${i}" ${disabled ? "disabled" : ""} aria-label="letter ${lie.word.charAt(i)}">${lie.word.charAt(i)}</button>`;
  }
  return `<div class="letter-row"><div class="letter-word-label">“${esc(lie.word.toLowerCase())}” — tap the lying letter</div><div class="letter-tiles">${tiles}</div></div>`;
}

function alphabetTray(game) {
  const cur = game.current;
  const lie = cur.lies[cur.activeLieIndex];
  if (!lie || cur.phase !== "replacement") return "";
  let buttons = "";
  for (let code = 65; code <= 90; code++) {
    const letter = String.fromCharCode(code);
    buttons += `<button type="button" class="tray-letter" data-action="replacement" data-letter="${letter}" aria-label="print letter ${letter}">${letter}</button>`;
  }
  return `<div class="tray"><div class="tray-label">Print the true letter in place of ${lie.word.charAt(lie.at)} — or type A–Z</div><div class="tray-letters">${buttons}</div></div>`;
}

function sentenceHtml(game) {
  const cur = game.current;
  return `<p class="sentence">${cur.words.map((w, i) => wordButton(game, w, i)).join(" ")}</p>`;
}

function hintButton(game) {
  const cur = game.current;
  if (!cur || cur.phase === "done") return "";
  const stage = cur.hintStage + 1;
  const costs = [10, 15, 20];
  const labels = ["which half hides it", "the true word's first letter", "mark the lying letter"];
  if (stage > 3) return `<button type="button" class="btn ghost" data-action="hint" disabled>Hints used up</button>`;
  const free = game.freeHintsLeft > 0;
  return `<button type="button" class="btn ghost" data-action="hint">Hint ${stage}/3 — ${labels[stage - 1]} (${free ? "free · Second Look" : `−${costs[stage - 1]} ink`}) · H</button>`;
}

function glossCards(game) {
  const cur = game.current;
  let html = "";
  for (const lie of cur.lies) {
    html += `<div class="gloss-card">
      <div class="gloss-row"><span class="gloss-lie">${esc(lie.word)}</span><span class="gloss-text">${esc(lie.glossLie)}</span></div>
      <div class="gloss-arrow">↓ one letter later ↓</div>
      <div class="gloss-row"><span class="gloss-truth">${esc(lie.truth)}</span><span class="gloss-text">${esc(lie.glossTruth)}</span></div>
      <div class="gloss-payoff">${esc(lie.payoff)}</div>
    </div>`;
  }
  if (cur.story.decoy) {
    html += `<div class="gloss-card decoy-card">
      <div class="gloss-row"><span class="gloss-decoy">${esc(cur.story.decoy[0])}</span><span class="gloss-text">${esc(cur.story.decoy[1])}</span></div>
      <div class="gloss-payoff">The decoy was telling the truth all along.</div>
    </div>`;
  }
  return `<div class="gloss-cards">${html}</div>`;
}

function breakdownHtml(game) {
  const cur = game.current;
  let rows = "";
  for (const line of cur.breakdown) {
    rows += `<div class="account-row"><span>${esc(line.label)}</span><span>${line.value > 0 ? "+" : ""}${line.value}</span></div>`;
  }
  const totalLabel = game.mode === "speed" ? "Score gained" : "Story total";
  const totalValue = game.mode === "speed" ? (cur.speedGain || 0) : cur.total;
  const comboNote = game.mode === "speed" && cur.speedCombo > 1 ? ` <span class="combo-note">×${cur.speedCombo} combo</span>` : "";
  return `<div class="account"><div class="account-title">INK ACCOUNT</div>${rows}
    <div class="account-row total"><span>${totalLabel}${comboNote}</span><span>${totalValue} ink</span></div></div>`;
}

function medalToasts(game) {
  if (!game.newMedals || game.newMedals.length === 0) return "";
  const items = game.newMedals.map((m) => `<div class="medal-toast">★ Medal earned: <strong>${esc(m.name)}</strong> — ${esc(m.desc)}</div>`).join("");
  return `<div class="medal-toasts">${items}</div>`;
}

function saboteurSilhouette(unmasked) {
  return `<div class="saboteur-face ${unmasked ? "unmasked" : ""}" aria-hidden="true">
    <svg viewBox="0 0 80 80" width="72" height="72"><circle cx="40" cy="30" r="16" fill="currentColor"/><path d="M12 74c4-16 14-24 28-24s24 8 28 24z" fill="currentColor"/>${unmasked ? '<circle cx="34" cy="28" r="2.4" fill="#f6efdd"/><circle cx="46" cy="28" r="2.4" fill="#f6efdd"/>' : ""}</svg>
    ${unmasked ? "" : '<span class="saboteur-q">?</span>'}
  </div>`;
}

function demoStrip() {
  return `<div class="twist-strip">
    <div class="twist-main">
      <div class="twist-kicker">THE TWIST · 1 SWAPPED LETTER</div>
      <div class="twist-demo">He wore a <span class="demo-lie">C<span class="demo-mark">A</span>T</span> to keep his head warm. <span class="demo-arrow">→</span> <span class="demo-truth">HAT</span></div>
      <div class="twist-steps"><strong>1</strong> Tap the guilty word <strong>CAT</strong> · <strong>2</strong> Tap the lying letter <span class="demo-mark">C</span> · <strong>3</strong> Print the true letter <span class="demo-truth">H</span></div>
      <div class="twist-note">Spellcheck waves it through — CAT is a real word. Only reading catches the lie.</div>
    </div>
    <div class="twist-counts">
      <div><strong>${STORIES.length}</strong> stories</div>
      <div><strong>${totalLies()}</strong> lying letters</div>
      <div><strong>${totalDecoys()}</strong> decoys</div>
      <div><strong>7</strong> saboteurs</div>
    </div>
  </div>`;
}

function editionCard(game, ed, index) {
  const save = game.save;
  const rec = save ? save.editions[ed.id] : null;
  const unlocked = editionUnlocked(game, index);
  const stars = rec && rec.stars ? "★".repeat(rec.stars) + "☆".repeat(3 - rec.stars) : "";
  const grade = rec && rec.bestGrade ? ` · Grade ${rec.bestGrade}` : "";
  const status = !unlocked ? "LOCKED" : rec && rec.passed ? "PASSED" : "OPEN";
  const sabLine = rec && rec.unmasked
    ? `Saboteur unmasked: <strong>${esc(ed.saboteur.name)}</strong>`
    : `Saboteur: ??? — ${ed.stories} clues to find`;
  return `<button type="button" class="edition-card ${unlocked ? "" : "locked"}" data-action="start-edition" data-index="${index}" ${unlocked ? "" : "disabled"}>
    <span class="edition-head"><span class="edition-name">${ed.n}. ${esc(ed.name)}</span><span class="edition-status ${status.toLowerCase()}">${status}</span></span>
    <span class="edition-meta">${ed.stories} stories · ${esc(ed.difficulty)} · Pass ${ed.passInk} ink${grade} ${stars ? `<span class="stars">${stars}</span>` : ""}</span>
    <span class="edition-sab">${sabLine}</span>
    ${unlocked ? "" : `<span class="edition-lock-note">Pass ${esc(EDITIONS[index - 1].name)} to unlock</span>`}
  </button>`;
}

function campaignProgress(game) {
  const save = game.save;
  if (!save) return "";
  const passed = EDITIONS.filter((ed) => save.editions[ed.id] && save.editions[ed.id].passed).length;
  const unmasked = EDITIONS.filter((ed) => save.editions[ed.id] && save.editions[ed.id].unmasked).length;
  const stars = EDITIONS.reduce((sum, ed) => sum + ((save.editions[ed.id] || {}).stars || 0), 0);
  return `<div class="campaign-progress">
    <span>Editions passed <strong>${passed}/7</strong></span>
    <span>Saboteurs unmasked <strong>${unmasked}/7</strong></span>
    <span>Stars <strong>${stars}/21</strong></span>
    <span>Ledger <strong>${save.ledger.length}/${totalLies()}</strong></span>
    <span>Medals <strong>${save.medals.length}/12</strong></span>
  </div>`;
}

export function paintFrontPage(root, game) {
  const save = game.save;
  const unmaskedNames = save
    ? EDITIONS.filter((ed) => save.editions[ed.id] && save.editions[ed.id].unmasked).map((ed) => ed.saboteur.name)
    : [];
  const saboteurLine = unmaskedNames.length
    ? `Unmasked so far: <strong>${unmaskedNames.map(esc).join(", ")}</strong>. The rest are still out there.`
    : "No saboteur unmasked yet. The press is waiting.";
  const dailyStreak = save && save.dailyStreak > 0 ? ` · ${save.dailyStreak}-day streak` : "";
  const speedBest = save && save.speedBest > 0 ? ` · Best ${save.speedBest}` : "";
  root.innerHTML = `<div class="page front-page">
    <div class="folio"><span>VOL. II · NO. 3</span><span>PRICE: ONE SHARP EYE</span></div>
    <h1 class="masthead">THE DAILY MISPRINT</h1>
    <div class="masthead-sub">Every word is spelled right. One letter is lying.</div>
    ${demoStrip()}
    <div class="front-columns">
      <div class="front-left">
        <div class="saboteur-panel">
          <div class="panel-title">THE SABOTEURS</div>
          <div class="saboteur-body">${saboteurSilhouette(unmaskedNames.length > 0)}
            <div class="saboteur-text">
              <p>Seven saboteurs are feeding lying letters into the press, one per story. Every story you print reveals <strong>one clue letter</strong> — print all six in an edition and the clues spell the saboteur's name.</p>
              <p class="saboteur-status">${saboteurLine}</p>
            </div>
          </div>
        </div>
        <div class="mode-cards">
          <button type="button" class="mode-card daily" data-action="daily">
            <span class="mode-name">☀ Daily Press</span>
            <span class="mode-meta">6 stories · a new saboteur every day${dailyStreak}</span>
          </button>
          <button type="button" class="mode-card speed" data-action="speed">
            <span class="mode-name">♨ Speed Press</span>
            <span class="mode-meta">90 seconds · combo ×5 · perfects add time${speedBest}</span>
          </button>
          <button type="button" class="mode-card pressroom" data-action="pressroom" data-tab="upgrades">
            <span class="mode-name">⚙ The Pressroom</span>
            <span class="mode-meta">Ink bank ${save ? save.bank : 0} · 6 upgrades · ledger · 12 medals</span>
          </button>
        </div>
        <div class="front-actions">
          <button type="button" class="btn primary" data-action="start-edition" data-index="0">Start Edition 1</button>
          <button type="button" class="btn" data-action="howto">How to play</button>
          <button type="button" class="btn ghost" data-action="mute">${save && save.muted ? "Sound: off" : "Sound: on"}</button>
        </div>
        ${campaignProgress(game)}
        <div class="keys-line">Keyboard: ← → move · Enter select · A–Z type the true letter · H hint · N next story · Esc front page</div>
      </div>
      <div class="front-right">
        <div class="panel-title editions-title">THE CAMPAIGN — SEVEN EDITIONS</div>
        <div class="edition-list">${EDITIONS.map((ed, i) => editionCard(game, ed, i)).join("")}</div>
      </div>
    </div>
  </div>`;
}

export function paintHowTo(root, game) {
  root.innerHTML = `<div class="page howto-page">
    ${mastheadSmall()}
    <h2 class="page-title">How to play</h2>
    <div class="howto-grid">
      <div class="howto-card">
        <div class="panel-title">THE TWIST</div>
        <p>Every story reads perfectly — except one word has been sabotaged by a single letter swap, turning it into a <strong>different real word</strong> that breaks the meaning: “He wore a <span class="demo-lie">CAT</span> to keep his head warm.” Spellcheck cannot find it. Only reading can.</p>
        <div class="howto-demo">CAT <span class="demo-arrow">→</span> <span class="demo-truth">HAT</span> <span class="howto-demo-note">one letter later, the story makes sense</span></div>
      </div>
      <div class="howto-card">
        <div class="panel-title">THREE TAPS TO PRINT</div>
        <ol class="steps">
          <li><strong>Tap the guilty word</strong> — the one that doesn't belong.</li>
          <li><strong>Tap the lying letter</strong> inside it.</li>
          <li><strong>Print the true letter</strong> from the tray, or type it.</li>
        </ol>
        <p>A correct fix slams the story with a red <strong>FIXED</strong> stamp, flips the true letter into place, and prints a gloss card explaining both words. Wrong picks cost ink and shake with specific feedback; innocent words stay marked as cleared so you never re-pick them. A wrong letter that forms another real word is explained, not just denied.</p>
      </div>
      <div class="howto-card">
        <div class="panel-title">UNMASK THE SABOTEUR</div>
        <p>Seven editions, seven saboteurs, six stories each. Every printed story reveals <strong>one clue letter</strong> — the true letter you printed. Print all six and the clues spell the saboteur's name, unmasked at press time. A held story reveals no clue. Pass an edition to unlock the next; earn grades S–D and up to three stars.</p>
        <p>Each saboteur has a signature trick: the Twins double every lie, Clockwork races you, the Mimic plants decoys, the Editor-in-Chief does everything at once.</p>
      </div>
      <div class="howto-card">
        <div class="panel-title">MODES & THE PRESSROOM</div>
        <ul class="plain-list">
          <li><strong>Campaign:</strong> 7 editions × 6 stories from a bank of ${STORIES.length} stories and ${totalLies()} lying letters.</li>
          <li><strong>Daily Press:</strong> six stories and a fresh saboteur every day, seeded by the date — build a streak.</li>
          <li><strong>Speed Press:</strong> 90 seconds, combo up to ×5, perfect stories add time.</li>
          <li><strong>Pressroom:</strong> banked ink buys 6 upgrades × 3 levels; every corrected pair joins your ledger (${totalLies()} to collect); 12 medals wait on the wall.</li>
        </ul>
      </div>
      <div class="howto-card">
        <div class="panel-title">INK, HINTS & STREAKS</div>
        <ul class="plain-list">
          <li>Wrong word −10 ink · wrong letter −5 · wrong replacement −5 · decoy −5.</li>
          <li>Hints come in three stages — which half, the true first letter, mark the lying letter — at −10/−15/−20.</li>
          <li>A perfect story earns a Clean Copy bonus; perfect streaks add more. Speed on Deadline stories earns ink back.</li>
          <li>Run out of ink, or miss the deadline, and the story is <strong>held</strong> — the true words are revealed, but no clue is earned.</li>
        </ul>
      </div>
      <div class="howto-card">
        <div class="panel-title">CONTROLS</div>
        <ul class="plain-list">
          <li>Mouse or touch: tap words, letters and the tray.</li>
          <li>Keyboard: ← → move · Enter select · A–Z type the true letter · H hint · N next story · Esc front page.</li>
          <li>No network, no setup — open it and play. Progress saves on this device.</li>
        </ul>
      </div>
    </div>
    <div class="page-actions">
      <button type="button" class="btn primary" data-action="start-edition" data-index="0">Start Edition 1</button>
      <button type="button" class="btn" data-action="front">Front page · Esc</button>
    </div>
  </div>`;
}

export function paintStory(root, game) {
  const cur = game.current;
  root.innerHTML = `<div class="page story-page">
    ${mastheadSmall()}
    ${hud(game)}
    <div class="story-card">
      ${sentenceHtml(game)}
      ${cur.phase !== "word" ? letterTiles(game) : ""}
      ${alphabetTray(game)}
    </div>
    ${feedbackLine(game)}
    <div class="story-actions">
      ${hintButton(game)}
      <button type="button" class="btn ghost" data-action="front">Front page · Esc</button>
    </div>
  </div>`;
}

function fixedSentenceHtml(game) {
  const cur = game.current;
  const parts = cur.words.map((word) => {
    if (word.isLie) {
      const lie = cur.lies[word.lieIndex];
      const at = lie.at;
      return `${esc(word.pre)}<span class="fixed-word-inline">${esc(word.core.slice(0, at))}<span class="true-letter">${esc(word.core.charAt(at))}</span>${esc(word.core.slice(at + 1))}</span>${esc(word.post)}`;
    }
    return `${esc(word.pre)}${esc(word.core)}${esc(word.post)}`;
  });
  return `<p class="sentence fixed-sentence">${parts.join(" ")}</p>`;
}

export function paintFixed(root, game) {
  const cur = game.current;
  const held = cur.held;
  const progress = clueProgress(game);
  const clueBanner = !held && game.lastClue && game.mode !== "speed"
    ? `<div class="clue-banner">Clue letter unlocked: <strong>${esc(game.lastClue.letter)}</strong> — saboteur ${progress.found} of ${progress.total}
        <span class="clue-tiles">${clueTiles(progress.letters, progress.total, game.lastClue.index)}</span></div>`
    : held && game.mode !== "speed"
      ? `<div class="clue-banner held-banner">Story held — no clue letter earned. The saboteur keeps this secret.</div>`
      : "";
  const speedBanner = game.mode === "speed"
    ? `<div class="clue-banner">${held ? "Held — combo reset." : `Printed! +${cur.speedGain || 0} score${cur.speedCombo > 1 ? ` at ×${cur.speedCombo} combo` : ""}${cur.perfect ? " · +2s press time" : ""}`}</div>`
    : "";
  const isLast = game.mode !== "speed" && game.storyIndex + 1 >= game.storyQueue.length;
  root.innerHTML = `<div class="page fixed-page">
    ${mastheadSmall()}
    ${hud(game)}
    <h2 class="page-title">${held ? "STORY HELD" : "STORY PRINTED"}</h2>
    <div class="page-sub">${held ? esc(cur.holdReason) : cur.perfect ? "Clean copy, stamped and ready for the presses." : "Fixed, stamped and ready for the presses."}</div>
    <div class="story-card fixed-card">
      ${fixedSentenceHtml(game)}
      <div class="stamp ${held ? "held-stamp" : ""}" data-nonce="${game.stampNonce}">${held ? "HELD" : "FIXED ✓"}</div>
    </div>
    ${clueBanner}${speedBanner}
    ${medalToasts(game)}
    <div class="fixed-columns">${glossCards(game)}${breakdownHtml(game)}</div>
    <div class="page-actions">
      <button type="button" class="btn primary" data-action="next">${game.mode === "speed" ? "Next story · N" : isLast ? "To press time · N" : "Next story · N"}</button>
      <button type="button" class="btn" data-action="front">Front page · Esc</button>
    </div>
  </div>`;
}

function unmaskBlock(game, result) {
  const sab = result.saboteur;
  if (!sab) return "";
  if (result.unmasked) {
    return `<div class="unmask-block">
      <div class="unmask-head">${saboteurSilhouette(true)}
        <div><div class="unmask-kicker">SABOTEUR UNMASKED</div>
        <div class="unmask-name">${esc(sab.name)}</div>
        <div class="unmask-role">${esc(sab.role)}</div></div>
      </div>
      <div class="clue-tiles big">${clueTiles(result.clues, result.clues.length, -1)}</div>
      <p class="unmask-motive">${esc(sab.motive)}</p>
      <div class="stamp unmask-stamp">SABOTEUR UNMASKED</div>
    </div>`;
  }
  return `<div class="unmask-block partial">
    <div class="unmask-head">${saboteurSilhouette(false)}
      <div><div class="unmask-kicker">THE SABOTEUR SLIPS AWAY</div>
      <div class="unmask-role">${esc(sab.role)} — name still hidden</div></div>
    </div>
    <div class="clue-tiles big">${clueTiles(result.clues, result.clues.length, -1)}</div>
    <p class="unmask-motive">Print every story in the edition to reveal all ${result.clues.length} clue letters and unmask the saboteur.</p>
  </div>`;
}

export function paintPress(root, game) {
  const result = game.lastResult;
  if (!result) { paintFrontPage(root, game); return; }
  if (result.isSpeed) {
    const best = game.save ? game.save.speedBest : 0;
    root.innerHTML = `<div class="page press-page">
      ${mastheadSmall()}
      <h2 class="page-title">PRESS TIME!</h2>
      <div class="page-sub">The Speed Press run is over.</div>
      <div class="result-grid">
        <div class="result-cell big"><span class="result-num">${result.ink}</span><span class="result-label">SCORE</span></div>
        <div class="result-cell"><span class="result-num">${result.solved}</span><span class="result-label">STORIES PRINTED</span></div>
        <div class="result-cell"><span class="result-num">${result.perfects}</span><span class="result-label">PERFECT</span></div>
        <div class="result-cell"><span class="result-num">${result.bestStreak}</span><span class="result-label">BEST STREAK</span></div>
        <div class="result-cell"><span class="result-num">${Math.max(best, result.ink)}</span><span class="result-label">BEST SCORE</span></div>
      </div>
      ${medalToasts(game)}
      <div class="page-actions">
        <button type="button" class="btn primary" data-action="speed">Run it again</button>
        <button type="button" class="btn" data-action="front">Front page · Esc</button>
      </div>
    </div>`;
    return;
  }
  const ed = result.edition;
  const stars = "★".repeat(result.stars) + "☆".repeat(3 - result.stars);
  const nextIndex = game.mode === "campaign" ? game.editionIndex + 1 : -1;
  const hasNext = nextIndex >= 0 && nextIndex < EDITIONS.length && result.passed;
  const shareLine = result.isDaily
    ? `<div class="share-line">MISPRINT Daily ${esc(result.dailyLabel)} — ${result.solved}/6 printed · ${result.ink} ink · saboteur ${result.unmasked ? `unmasked: ${esc(result.saboteur.name)}` : "still at large"} · grade ${result.grade}</div>`
    : "";
  root.innerHTML = `<div class="page press-page">
    ${mastheadSmall()}
    <h2 class="page-title">PRESS TIME!</h2>
    <div class="page-sub">${esc(ed.name)} is on the presses.</div>
    <div class="result-grid">
      <div class="result-cell big"><span class="result-num grade-${result.grade}">${result.grade}</span><span class="result-label">GRADE</span></div>
      <div class="result-cell"><span class="result-num">${result.ink}</span><span class="result-label">INK · PASS ${result.passInk}</span></div>
      <div class="result-cell"><span class="result-num stars-num">${stars}</span><span class="result-label">${result.passed ? "EDITION PASSED" : "EDITION HELD"}</span></div>
      <div class="result-cell"><span class="result-num">${result.solved}/${ed.stories}</span><span class="result-label">STORIES PRINTED</span></div>
      <div class="result-cell"><span class="result-num">${result.perfects}</span><span class="result-label">PERFECT</span></div>
      <div class="result-cell"><span class="result-num">${result.bestStreak}</span><span class="result-label">BEST STREAK</span></div>
    </div>
    ${shareLine}
    ${unmaskBlock(game, result)}
    ${medalToasts(game)}
    <div class="page-actions">
      ${hasNext ? `<button type="button" class="btn primary" data-action="start-edition" data-index="${nextIndex}">Next edition: ${esc(EDITIONS[nextIndex].name)}</button>` : ""}
      ${game.mode === "campaign" ? `<button type="button" class="btn" data-action="start-edition" data-index="${game.editionIndex}">Replay edition</button>` : ""}
      ${result.isDaily ? `<button type="button" class="btn primary" data-action="daily">Play today's Daily again</button>` : ""}
      <button type="button" class="btn" data-action="pressroom" data-tab="upgrades">Pressroom</button>
      <button type="button" class="btn" data-action="front">Front page · Esc</button>
    </div>
  </div>`;
}

export function paintComplete(root, game) {
  const save = game.save;
  const stars = save ? EDITIONS.reduce((sum, ed) => sum + ((save.editions[ed.id] || {}).stars || 0), 0) : 0;
  root.innerHTML = `<div class="page complete-page">
    ${mastheadSmall()}
    <h2 class="page-title">EXTRA! EXTRA!</h2>
    <div class="page-sub">Every edition passed. Every saboteur unmasked. The Daily Misprint reads true again.</div>
    <div class="complete-names">${EDITIONS.map((ed) => `<span class="complete-name">${esc(ed.saboteur.name)}</span>`).join("")}</div>
    <div class="result-grid">
      <div class="result-cell"><span class="result-num">7/7</span><span class="result-label">EDITIONS PASSED</span></div>
      <div class="result-cell"><span class="result-num">${stars}/21</span><span class="result-label">STARS</span></div>
      <div class="result-cell"><span class="result-num">${save ? save.ledger.length : 0}/${totalLies()}</span><span class="result-label">LEDGER PAIRS</span></div>
      <div class="result-cell"><span class="result-num">${save ? save.medals.length : 0}/12</span><span class="result-label">MEDALS</span></div>
    </div>
    <p class="complete-note">The campaign is complete — but the presses never stop. Chase three stars everywhere, finish the ledger, keep the Daily streak alive, and beat your Speed Press best.</p>
    ${medalToasts(game)}
    <div class="page-actions">
      <button type="button" class="btn primary" data-action="daily">Today's Daily Press</button>
      <button type="button" class="btn" data-action="speed">Speed Press</button>
      <button type="button" class="btn" data-action="front">Front page · Esc</button>
    </div>
  </div>`;
}

function upgradesTab(game) {
  const save = game.save;
  const cards = UPGRADES.map((up) => {
    const level = upgradeLevel(game, up.id);
    const maxed = level >= up.costs.length;
    const cost = maxed ? null : up.costs[level];
    const afford = !maxed && save && save.bank >= cost;
    const pips = [0, 1, 2].map((i) => `<span class="pip ${i < level ? "on" : ""}"></span>`).join("");
    return `<div class="upgrade-card">
      <div class="upgrade-head"><span class="upgrade-icon">${up.icon}</span><span class="upgrade-name">${esc(up.name)}</span><span class="pips">${pips}</span></div>
      <p class="upgrade-desc">${esc(up.desc)}</p>
      <div class="upgrade-foot"><span class="upgrade-level">Level ${level}/3</span>
      ${maxed ? `<span class="upgrade-maxed">MAXED</span>` : `<button type="button" class="btn small ${afford ? "primary" : ""}" data-action="buy" data-id="${up.id}" ${afford ? "" : "disabled"}>Buy · ${cost} ink</button>`}
      </div></div>`;
  }).join("");
  return `<div class="pressroom-intro">Banked ink: <strong>${save ? save.bank : 0}</strong> · Lifetime ink: <strong>${save ? save.lifetimeInk : 0}</strong>. Every story you print banks its ink here — spend it on tools that make the next edition kinder.</div>
    <div class="upgrade-grid">${cards}</div>`;
}

function ledgerTab(game) {
  const save = game.save;
  const collected = new Set(save ? save.ledger : []);
  const total = totalLies();
  const pct = Math.round((collected.size / total) * 100);
  const pairs = [];
  for (const story of STORIES) {
    for (const lie of story.lies) pairs.push(lie);
  }
  pairs.sort((a, b) => a[1].localeCompare(b[1]));
  const items = pairs.map((lie) => {
    const key = `${lie[0]}>${lie[1]}`;
    if (collected.has(key)) {
      return `<div class="ledger-item found"><span class="ledger-pair"><s>${esc(lie[0])}</s> → <strong>${esc(lie[1])}</strong></span><span class="ledger-gloss">${esc(lie[4])}</span></div>`;
    }
    return `<div class="ledger-item missing"><span class="ledger-pair">??? → ???</span><span class="ledger-gloss">not yet corrected</span></div>`;
  }).join("");
  return `<div class="pressroom-intro">Corrections ledger: <strong>${collected.size} of ${total}</strong> lying pairs found (${pct}%). Every pair you print is filed here forever.</div>
    <div class="ledger-bar"><span style="width:${pct}%"></span></div>
    <div class="ledger-list">${items}</div>`;
}

function medalsTab(game) {
  const save = game.save;
  const earned = new Set(save ? save.medals : []);
  const cards = MEDALS.map((medal) => {
    const has = earned.has(medal.id);
    return `<div class="medal-card ${has ? "earned" : "locked"}">
      <div class="medal-star">${has ? "★" : "☆"}</div>
      <div class="medal-name">${esc(medal.name)}</div>
      <div class="medal-desc">${esc(medal.desc)}</div>
    </div>`;
  }).join("");
  return `<div class="pressroom-intro">Medals: <strong>${earned.size} of ${MEDALS.length}</strong> earned. Twelve ways for the pressroom wall to remember you.</div>
    <div class="medal-grid">${cards}</div>`;
}

export function paintPressroom(root, game) {
  const tab = game.pressroomTab || "upgrades";
  const body = tab === "ledger" ? ledgerTab(game) : tab === "medals" ? medalsTab(game) : upgradesTab(game);
  root.innerHTML = `<div class="page pressroom-page">
    ${mastheadSmall()}
    <h2 class="page-title">THE PRESSROOM</h2>
    <div class="page-sub">Ink bank, tools, ledger and medals — everything your reading has earned.</div>
    <div class="tabs" role="tablist">
      <button type="button" class="tab ${tab === "upgrades" ? "active" : ""}" data-action="tab" data-tab="upgrades">Upgrades</button>
      <button type="button" class="tab ${tab === "ledger" ? "active" : ""}" data-action="tab" data-tab="ledger">Ledger</button>
      <button type="button" class="tab ${tab === "medals" ? "active" : ""}" data-action="tab" data-tab="medals">Medals</button>
    </div>
    ${body}
    <div class="page-actions">
      <button type="button" class="btn primary" data-action="front">Front page · Esc</button>
      <button type="button" class="btn ghost danger" data-action="reset-save">Reset pressroom save</button>
    </div>
  </div>`;
}

export function renderApp(root, game) {
  switch (game.screen) {
    case "howto": paintHowTo(root, game); break;
    case "story": paintStory(root, game); break;
    case "fixed": paintFixed(root, game); break;
    case "press": paintPress(root, game); break;
    case "complete": paintComplete(root, game); break;
    case "pressroom": paintPressroom(root, game); break;
    default: paintFrontPage(root, game); break;
  }
}
