import { element, find } from "./dom";
import type { State } from "./types";

const HINTS = {
  normal: [
    ["h j k l", "Move"],
    ["a", "New"],
    ["v", "Visual"],
    ["⌘K", "Commands"],
  ],
  visual: [
    ["h j k l", "Extend"],
    ["a", "Create"],
    ["Esc", "Cancel"],
  ],
  standard: [
    ["↑ ↓ ← →", "Move"],
    ["↵", "New or open"],
    ["⌘K", "Commands"],
  ],
};

export function renderStatus(root: HTMLElement, state: State) {
  const vim = root.dataset.keymap === "vim";
  const mode = !vim
    ? "Vim off"
    : state.visual?.mode === "visualLine"
      ? "VISUAL LINE"
      : state.visual
        ? "VISUAL"
        : "NORMAL";
  const button = find(root, "[data-mode]");
  button.textContent = mode;
  button.classList.toggle("active", Boolean(state.visual));
  const hints = HINTS[!vim ? "standard" : state.visual ? "visual" : "normal"];
  find(root, "[data-hints]").replaceChildren(
    ...hints.map(([keys, text]) => {
      return element("span", {}, element("kbd", {}, keys!), ` ${text}`);
    }),
  );
}
