// input.js — mouse and keyboard binding for MISPRINT!
// Job: translate clicks and key presses into handler calls. It knows the
// data-action vocabulary painted by render.js, but no game rules.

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
    else if (action === "extra") handlers.onExtra();
    else if (action === "rush") handlers.onRush();
    else if (action === "start-edition") handlers.onStartEdition(Number(el.dataset.index));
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
