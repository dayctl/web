import assert from "node:assert/strict";
import { test } from "node:test";
import { parseShortcuts } from "./parse-shortcuts.mjs";

const source = `## Navigation
| Action | Standard | Vim |
| --- | --- | --- |
| Today | \`Mod+T\` | \`t\` |
## Search, palette and command line
| Action | Shortcut |
| --- | --- |
| Command line | \`Mod+Shift+K\`, \`:\` in Vim |
## Settings and interface
| Action | Shortcut |
| --- | --- |
| Toggle the sidebar | \`Mod+B\` (Standard) / \`b\` (Vim) |
## Command line
| Command | Action |
| --- | --- |
| \`:today\` | Go to [today](#x) |
`;

test("splits shortcuts by keymap and strips links", () => {
  const { shortcuts, commands } = parseShortcuts(source);
  const keys = shortcuts.map(({ standard, vim }) => [standard, vim]);
  assert.deepEqual(keys, [
    ["`Mod+T`", "`t`"],
    ["`Mod+Shift+K`", "`Mod+Shift+K`, `:`"],
    ["`Mod+B`", "`b`"],
  ]);
  assert.equal(commands[0].action, "Go to today");
});

test("rejects a document without tables", () => {
  assert.throws(() => parseShortcuts("# Nothing"));
});

const row = (heading, line) => `${source}## ${heading}
| Action | Standard | Vim |
| --- | --- | --- |
${line}
`;

test("imports tasks and regions, and leaves unset keys empty", () => {
  const text = row("Tasks", "| Complete | `Space` | `Space` |").concat(
    "## Moving between regions\n| Action | Standard | Vim |\n| --- | --- | --- |\n| Next workspace |  | `gw` |\n",
  );
  const { shortcuts } = parseShortcuts(text);
  assert.equal(shortcuts.find((item) => item.category === "Tasks").action, "Complete");
  assert.deepEqual(shortcuts.at(-1), {
    category: "Regions",
    action: "Next workspace",
    standard: "",
    vim: "`gw`",
  });
});

test("rejects entries that would be lost or wrong", () => {
  const invalid = {
    "Unknown shortcut section": row("New area", "| Go | `g` | `g` |"),
    "Uneven row": row("Tasks", "| Split | `a|b` | `c` |"),
    "Duplicate shortcut": row("Tasks", "| Same | `a` | `b` |\n| Same | `c` | `d` |"),
    "Shortcut without keys": row("Tasks", "| Nothing | — |  |"),
    "Unclosed code": row("Tasks", "| Broken | `a | `b` |"),
    "Unknown table": `${source}## Extra\n| Name | Value |\n| --- | --- |\n| a | b |\n`,
  };
  for (const [message, text] of Object.entries(invalid)) {
    assert.throws(() => parseShortcuts(text), new RegExp(message));
  }
});
