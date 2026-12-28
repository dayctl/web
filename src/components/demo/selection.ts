import { emptyDraft } from "./data";
import { DAY_END, DAY_START, SLOT } from "./types";
import type { Draft, State, Visual } from "./types";

export function selectionDraft(state: State, anchor: Visual | null = state.visual): Draft {
  if (!anchor) return emptyDraft(state.cursor, state.view === "month" ? 540 : state.slot);
  const points = [
    { date: anchor.date, slot: anchor.slot },
    { date: state.cursor, slot: state.slot },
  ].sort((a, b) => a.date.localeCompare(b.date) || a.slot - b.slot);
  const [first, last] = points as [(typeof points)[number], (typeof points)[number]];
  const draft = emptyDraft(first.date, first.slot);
  draft.until = last.date;
  draft.end = Math.min(DAY_END, last.slot + SLOT);
  if (anchor.mode === "visualLine" || state.view === "month") {
    Object.assign(draft, { allDay: true, start: 540, end: 600 });
  }
  return draft;
}

export function selectedRange(state: State, date: string): [number, number] | null {
  if (!state.visual) return null;
  const draft = selectionDraft(state);
  if (date < draft.date || date > draft.until) return null;
  if (draft.allDay) return [DAY_START, DAY_END];
  return [
    date === draft.date ? draft.start : DAY_START,
    date === draft.until ? draft.end : DAY_END,
  ];
}
