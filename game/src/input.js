// input.js — mouse, touch and keyboard for MISPRINT! v3.
// Translates clicks and keys into handler calls. It knows the
// data-action vocabulary painted by render.js, but no game rules:
// every decision still happens in engine.js.

export function bindInput(root, handlers) {
  function onClick(event) {
    const el = event.target.closest("[data-action]");
    if (!el || el.disabled) return;
    const action = el.dataset.action;
    if (action === "word") handlers.onWord(Number(el.dataset.index));
    else if (action === "letter") handlers.onLetter(Number(el.dataset.index));
    else if (action === "replacement") handlers.onReplacement(el.dataset.letter);
    else if (action === "hint") handlers.onHint();
    else if (action === "next") handlers.onNext();
    else if (action === "front") handlers.onFront();
    else if (action === "howto") handlers.onHowTo();
    else if (action === "pressroom") handlers.onPressroom(el.dataset.tab || "upgrades");
    else if (action === "tab") handlers.onPressroom(el.dataset.tab);
    else if (action === "buy") handlers.onBuy(el.dataset.id);
    else if (action === "start-edition") handlers.onStartEdition(Number(el.dataset.index));
    else if (action === "daily") handlers.onDaily();
    else if (action === "speed") handlers.onSpeed();
    else if (action === "mute") handlers.onMute();
    else if (action === "reset-save") handlers.onResetSave();
  }

  function onKeyDown(event) {
    const key = event.key;
    if (key === "Escape") {
      event.preventDefault();
      handlers.onEscape();
      return;
    }
    if (key === "ArrowLeft" || key === "ArrowRight") {
      event.preventDefault();
      handlers.onMove(key === "ArrowLeft" ? -1 : 1);
      return;
    }
    if (key === "Enter" || key === " ") {
      const active = document.activeElement;
      const isButton = active && active.tagName === "BUTTON" && root.contains(active);
      if (key === " " && !isButton) return;
      if (isButton && active.dataset.action) {
        event.preventDefault();
        active.click();
        return;
      }
      event.preventDefault();
      handlers.onConfirm();
      return;
    }
    if (/^[a-zA-Z]$/.test(key)) {
      const letter = key.toUpperCase();
      if (letter === "H" && handlers.onHintKey()) { event.preventDefault(); return; }
      if (letter === "N" && handlers.onNextKey()) { event.preventDefault(); return; }
      if (handlers.onTypeLetter(letter)) event.preventDefault();
    }
  }

  root.addEventListener("click", onClick);
  document.addEventListener("keydown", onKeyDown);

  return function unbindInput() {
    root.removeEventListener("click", onClick);
    document.removeEventListener("keydown", onKeyDown);
  };
}
