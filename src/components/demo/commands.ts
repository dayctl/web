import themes from "../../data/themes.json";
import { bindings } from "./bindings";
import { eventCommands, type Command } from "./palette";
import type { Action, Keymap, State } from "./types";

interface Handlers {
  run: (action: Action) => void;
  setKeymap: (value: Keymap) => void;
  select: (id: string) => void;
  reset: () => void;
}

const HIDDEN: readonly Action[] = ["palette", "close", "open"];

export function commandList(
  root: HTMLElement,
  state: State,
  { run, setKeymap, select, reset }: Handlers,
): Command[] {
  const unique = new Map(bindings("vim").map((binding) => [binding.action, binding]));
  return [
    ...[...unique.values()]
      .filter(({ action }) => !HIDDEN.includes(action))
      .map(({ action, key, label }) => ({ label, keys: key, run: () => run(action) })),
    ...(["standard", "vim"] as const).map((value) => ({
      label: `Keymap: ${value === "vim" ? "Vim" : "Standard"}`,
      run: () => setKeymap(value),
    })),
    ...themes.map(({ id, label }) => ({
      label: `Theme: ${label}`,
      run: () => root.dispatchEvent(new CustomEvent("demo:theme", { detail: id })),
    })),
    { label: "Reset calendar", run: reset },
    ...eventCommands(state, select),
  ];
}
