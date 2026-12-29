import data from "../data/shortcuts.json";

export function shortcutsFor(category: string, actions: readonly string[]) {
  return actions.map((action) => {
    const found = data.shortcuts.find(
      (item) => item.category === category && item.action === action,
    );
    if (!found) throw new Error(`No shortcut "${action}" in ${category}.`);
    return found;
  });
}
