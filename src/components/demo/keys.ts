import { bindings } from "./bindings";
import type { Action, Keymap } from "./types";

const NAMES: Record<string, string> = {
  "←": "ArrowLeft",
  "→": "ArrowRight",
  "↑": "ArrowUp",
  "↓": "ArrowDown",
  "Page Up": "PageUp",
  "Page Down": "PageDown",
  "Shift+Page Up": "Shift+PageUp",
  "Shift+Page Down": "Shift+PageDown",
};

function token(event: KeyboardEvent): string {
  const mod = event.metaKey || event.ctrlKey;
  const digit = /^Digit(\d)$/.exec(event.code)?.[1];
  let key = (mod || event.altKey) && digit ? digit : event.key;
  if (mod && key.length === 1) key = key.toUpperCase();
  const shift = event.shiftKey && event.key.length > 1;
  return [mod && "Mod", event.altKey && "Alt", shift && "Shift", key].filter(Boolean).join("+");
}

export function createKeyReader() {
  let pending = "";
  let timer = 0;
  return (event: KeyboardEvent, keymap: Keymap): Action | "pending" | null => {
    const pressed = token(event);
    const sequence = pending + pressed;
    const list = bindings(keymap);
    window.clearTimeout(timer);
    pending = "";
    const match = list.find((item) => (NAMES[item.key] ?? item.key) === sequence);
    if (match) return match.action;
    if (list.some((item) => item.key === pressed + pressed)) {
      pending = pressed;
      timer = window.setTimeout(() => (pending = ""), 1000);
      return "pending";
    }
    return null;
  };
}
