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
