import reference from "../../data/shortcuts.json";
import type { Action, Keymap } from "./types";

const ROWS: [row: string, ...actions: [Action, string][]][] = [
  ["Previous / next day", ["prevDay", "Previous day"], ["nextDay", "Next day"]],
  ["Previous / next time slot (or week, in Month)", ["prevSlot", "Up"], ["nextSlot", "Down"]],
  ["Previous / next period", ["prevPeriod", "Previous period"], ["nextPeriod", "Next period"]],
  ["Previous / next month", ["prevMonth", "Previous month"], ["nextMonth", "Next month"]],
  ["Start / end of month", ["startMonth", "Start of month"], ["endMonth", "End of month"]],
  ["First / last time slot of the day", ["firstSlot", "First slot"], ["lastSlot", "Last slot"]],
  ["Today", ["today", "Today"]],
  ["Day", ["day", "Day view"]],
  ["Week", ["week", "Week view"]],
  ["Month", ["month", "Month view"]],
  ["New event at the cursor", ["new", "New event"]],
  ["Open selected event, or create at the cursor", ["open", "Open or create"]],
  ["Edit selected event", ["edit", "Edit event"]],
  ["Delete selected event", ["delete", "Delete event"]],
  ["Copy selected event", ["copy", "Copy event"]],
  ["Paste at the cursor", ["paste", "Paste event"]],
  ["Undo the last reschedule", ["undo", "Undo reschedule"]],
  ["Select a time range", ["visual", "Select a time range"]],
  ["Select whole days", ["visualLine", "Select whole days"]],
  ["Command palette", ["palette", "Command palette"]],
  ["Cancel / close", ["close", "Cancel"]],
];

const BROWSER_RESERVED = new Set(["Mod+T", "Mod+N"]);

export interface Binding {
  action: Action;
  key: string;
  label: string;
}

export function bindings(keymap: Keymap): Binding[] {
  return ROWS.flatMap(([row, ...actions]) => {
    const found = reference.shortcuts.find((item) => item.action === row);
    if (!found) throw new Error(`Demo binding missing from the shortcut reference: ${row}`);
    const keys = [...found[keymap].matchAll(/`([^`]+)`/g)].map((match) => match[1] ?? "");
    return keys.flatMap((key, index) => {
      const entry = actions.length === 1 ? actions[0] : actions[index];
      if (!entry || BROWSER_RESERVED.has(key)) return [];
      return [{ action: entry[0], key, label: entry[1] }];
    });
  });
}
