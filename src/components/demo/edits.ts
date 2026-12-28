import { addDays, parseDate } from "./dates";
import { DAY_END, DAY_START, SLOT } from "./types";
import type { DemoEvent, Draft, State } from "./types";

const daysBetween = (from: string, to: string) =>
  Math.round((parseDate(to).getTime() - parseDate(from).getTime()) / 86_400_000);

export const findEvent = (state: State, id: string | null) =>
  state.events.find((item) => item.id === id);

function reschedule(
  state: State,
  event: DemoEvent,
  next: Pick<DemoEvent, "date" | "until" | "start" | "end">,
) {
  const { id, date, until, start, end } = event;
  if (date === next.date && until === next.until && start === next.start && end === next.end)
    return false;
  state.undo = { id, date, until, start, end };
  Object.assign(event, next);
  Object.assign(state, { selected: id, cursor: next.date, slot: next.start, details: false });
  return true;
}

export function moveEvent(state: State, id: string, date: string, start: number) {
  const event = findEvent(state, id);
  if (!event) return false;
  const length = event.end - event.start;
  const single = event.date === event.until;
  const from = single ? Math.max(DAY_START, Math.min(DAY_END - length, start)) : event.start;
  const until = addDays(date, daysBetween(event.date, event.until));
  return reschedule(state, event, { date, until, start: from, end: from + length });
}

export function resizeEvent(state: State, id: string, start: number, end: number) {
  const event = findEvent(state, id);
  if (!event || end - start < SLOT) return false;
  return reschedule(state, event, { date: event.date, until: event.until, start, end });
}

export function undo(state: State) {
  const last = state.undo;
  const event = findEvent(state, last?.id ?? null);
  if (!last || !event) return;
  Object.assign(event, last);
  Object.assign(state, { selected: last.id, cursor: last.date, slot: last.start, undo: null });
}

let count = 0;

export function addEvent(state: State, draft: Draft): DemoEvent {
  count += 1;
  const event = { ...draft, id: `new-${count}` };
  state.events.push(event);
  Object.assign(state, {
    selected: event.id,
    cursor: event.date,
    slot: event.allDay ? state.slot : event.start,
    visual: null,
  });
  return event;
}

export function removeEvent(state: State, id: string) {
  state.events = state.events.filter((item) => item.id !== id);
  Object.assign(state, { selected: null, details: false, confirming: false, undo: null });
}

export function paste(state: State) {
  const copy = state.clipboard;
  if (!copy) return null;
  const length = copy.end - copy.start;
  const start = copy.allDay ? copy.start : Math.min(state.slot, DAY_END - length);
  const until = addDays(state.cursor, daysBetween(copy.date, copy.until));
  const end = copy.date === copy.until ? start + length : copy.end;
  return addEvent(state, { ...copy, date: state.cursor, until, start, end });
}
