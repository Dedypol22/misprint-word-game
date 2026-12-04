// save.js — the pressroom ledger that survives between visits.
// Everything the campaign remembers lives here: ink bank, upgrades,
// medals, edition records, the corrections ledger, daily streak and
// best scores. Stored in localStorage; if storage is unavailable
// (private mode, file:// quirks) the game still plays for the
// session and simply forgets on reload.

const KEY = "misprint-pressroom-v3";

export function freshSave() {
  return {
    bank: 0,
    lifetimeInk: 0,
    storiesPrinted: 0,
    upgrades: {},
    medals: [],
    editions: {},
    ledger: [],
    dailyStreak: 0,
    lastDaily: null,
    dailyBest: 0,
    speedBest: 0,
    muted: false,
  };
}

function storage() {
  try {
    const probe = "__misprint_probe__";
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadSave() {
  const store = storage();
  if (!store) return freshSave();
  try {
    const raw = store.getItem(KEY);
    if (!raw) return freshSave();
    const parsed = JSON.parse(raw);
    return { ...freshSave(), ...parsed };
  } catch {
    return freshSave();
  }
}

export function storeSave(save) {
  const store = storage();
  if (!store) return false;
  try {
    store.setItem(KEY, JSON.stringify(save));
    return true;
  } catch {
    return false;
  }
}

export function resetSave() {
  const store = storage();
  if (store) {
    try { store.removeItem(KEY); } catch { /* session-only save */ }
  }
  return freshSave();
}
