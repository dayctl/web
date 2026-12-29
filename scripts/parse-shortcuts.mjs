const CATEGORIES = {
  Navigation: "Navigation",
  "Calendar views": "Calendar views",
  Events: "Events",
  Selection: "Selection",
  Tasks: "Tasks",
  "Moving between regions": "Regions",
  "Search, palette and command line": "Search and commands",
  "Settings and interface": "Application controls",
};

const SHARED_CATEGORIES = {
  "Search events": "Search",
  "Search tasks": "Search",
  "Command palette": "Command palette",
  "Command line": "Command line",
  "Keyboard shortcuts help": "Application controls",
};

const plain = (text) => text.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").trim();

function tables(source) {
  const result = [];
  let heading = "";
  let table = null;
  for (const line of source.split("\n")) {
    if (line.startsWith("#")) heading = line.replace(/^#+\s*/, "");
    if (!line.startsWith("|")) {
      table = null;
      continue;
    }
    const cells = line.slice(1, line.lastIndexOf("|")).split("|").map(plain);
    if (!table) result.push((table = { heading, columns: cells, rows: [] }));
    else if (!cells.every((cell) => /^:?-+:?$/.test(cell))) table.rows.push(cells);
  }
  return result;
}

const value = (cell) => (cell && cell !== "—" ? cell : "");

function shared(cell, mode) {
  const other = mode === "vim" ? "Standard" : "Vim";
  return cell
    .split(/,\s*(?:or\s+)?| \/ /)
    .filter((part) => !part.includes(`(${other})`))
    .filter((part) => mode === "vim" || !part.includes("in Vim"))
    .map((part) => part.replace(/ \((Standard|Vim)\)| in Vim/g, "").trim())
    .join(", ");
}

function shortcut(table, [action, ...cells]) {
  const column = (name) => value(cells[table.columns.indexOf(name) - 1]);
  if (table.columns.includes("Shortcut")) {
    const cell = column("Shortcut");
    const split = /\((Standard|Vim)\)|in Vim/.test(cell);
    const standard = split ? shared(cell, "standard") : cell;
    const vim = split ? shared(cell, "vim") : cell;
    const category = SHARED_CATEGORIES[action] ?? CATEGORIES[table.heading];
    if (!category) throw new Error(`No category for shortcut: ${action}`);
    return { category, action, standard, vim };
  }
  const category = CATEGORIES[table.heading];
  if (!category) throw new Error(`Unknown shortcut section: ${table.heading}`);
  return { category, action, standard: column("Standard"), vim: column("Vim") };
}

export function parseShortcuts(source) {
  const all = tables(source);
  const shortcuts = all
    .filter(({ columns }) => ["Standard", "Vim", "Shortcut"].some((name) => columns.includes(name)))
    .flatMap((table) => table.rows.map((row) => shortcut(table, row)));
  const rows = (first) => all.find(({ columns }) => columns[0] === first)?.rows ?? [];
  const commands = rows("Command").map(([usage, action]) => ({ usage, action }));
  const dates = rows("Form").map(([form, meaning]) => ({ form, meaning }));
  if (!shortcuts.length || !commands.length) throw new Error("Shortcut reference not recognised.");
  return { shortcuts, commands, dates };
}
