import { addDays, addMonths, dateKey, parseDate, startOfWeek } from "./dates";
import { undo } from "./edits";
import { DAY_END, DAY_START, SLOT } from "./types";
import type { Action, DemoEvent, State } from "./types";

const clampSlot = (minutes: number) => Math.max(DAY_START, Math.min(DAY_END - SLOT, minutes));

export function eventsOn(state: State, date: string): DemoEvent[] {
  return state.events
    .filter((event) => event.date <= date && date <= event.until)
    .filter((event) => !state.hidden.includes(event.calendar))
    .sort((a, b) => Number(b.allDay) - Number(a.allDay) || a.start - b.start);
}

export function segment(event: DemoEvent, date: string): [start: number, end: number] {
  return [
    date === event.date ? event.start : DAY_START,
    date === event.until ? event.end : DAY_END,
  ];
}

export function eventAtCursor(state: State): DemoEvent | undefined {
  return eventsOn(state, state.cursor).find((event) => {
    if (state.view === "month") return true;
    const [start, end] = segment(event, state.cursor);
    return !event.allDay && start <= state.slot && state.slot < end;
  });
}

export function periodDays(state: State): string[] {
  if (state.view === "day") return [state.cursor];
  if (state.view === "week") {
    const monday = startOfWeek(state.cursor);
    return Array.from({ length: 7 }, (_, index) => addDays(monday, index));
  }
  const first = startOfWeek(`${state.cursor.slice(0, 8)}01`);
  return Array.from({ length: 42 }, (_, index) => addDays(first, index));
}

function step(state: State, direction: number) {
  if (state.view === "month") state.cursor = addMonths(state.cursor, direction);
  else state.cursor = addDays(state.cursor, direction * (state.view === "week" ? 7 : 1));
}

function vertical(state: State, direction: number) {
  if (state.view === "month") state.cursor = addDays(state.cursor, direction * 7);
  else state.slot = clampSlot(state.slot + direction * SLOT);
}

export function apply(state: State, action: Action) {
  const date = parseDate(state.cursor);
  const monthEdge = (offset: number, day: number) =>
    dateKey(new Date(date.getFullYear(), date.getMonth() + offset, day, 12));
  const toggle = (mode: "visual" | "visualLine") => {
    const anchor = state.visual ?? { date: state.cursor, slot: state.slot };
    state.visual = state.visual?.mode === mode ? null : { ...anchor, mode };
    state.selected = null;
  };
  const actions: Partial<Record<Action, () => void>> = {
    prevDay: () => (state.cursor = addDays(state.cursor, -1)),
    nextDay: () => (state.cursor = addDays(state.cursor, 1)),
    prevSlot: () => vertical(state, -1),
    nextSlot: () => vertical(state, 1),
    prevPeriod: () => step(state, -1),
    nextPeriod: () => step(state, 1),
    prevMonth: () => (state.cursor = addMonths(state.cursor, -1)),
    nextMonth: () => (state.cursor = addMonths(state.cursor, 1)),
    startMonth: () => (state.cursor = monthEdge(0, 1)),
    endMonth: () => (state.cursor = monthEdge(1, 0)),
    firstSlot: () => (state.slot = DAY_START),
    lastSlot: () => (state.slot = DAY_END - SLOT),
    today: () => (state.cursor = dateKey(new Date())),
    day: () => (state.view = "day"),
    week: () => (state.view = "week"),
    month: () => (state.view = "month"),
    close: () => Object.assign(state, { selected: null, visual: null, details: false }),
    visual: () => toggle("visual"),
    visualLine: () => toggle("visualLine"),
    undo: () => undo(state),
  };
  if (action !== "close" && action !== "delete") state.details = false;
  actions[action]?.();
}
