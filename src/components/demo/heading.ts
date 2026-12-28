import { format, parseDate } from "./dates";
import { find } from "./dom";
import { eventsOn, periodDays } from "./engine";
import type { State } from "./types";

export function weekNumber(key: string): number {
  const date = parseDate(key);
  date.setDate(date.getDate() + 3 - ((date.getDay() + 6) % 7));
  const first = new Date(date.getFullYear(), 0, 4);
  const offset = 3 - ((first.getDay() + 6) % 7);
  return 1 + Math.round(((date.getTime() - first.getTime()) / 86400000 - offset) / 7);
}

function title(state: State, days: string[]): string {
  if (state.view === "month") return format(state.cursor, { month: "long", year: "numeric" });
  if (state.view === "day") {
    return format(state.cursor, { day: "numeric", month: "long", year: "numeric" });
  }
  const from = format(days[0]!, { month: "short", year: "numeric" });
  const to = format(days[6]!, { month: "short", year: "numeric" });
  return from === to ? from : `${from} – ${to}`;
}

export function renderHeading(root: HTMLElement, state: State) {
  const days = periodDays(state);
  find(root, "[data-title]").textContent = title(state, days);
  const minutes = days
    .flatMap((day) => eventsOn(state, day))
    .reduce((sum, event) => sum + (event.allDay ? 0 : event.end - event.start), 0);
  const hours = Math.round(minutes / 60);
  find(root, "[data-meta]").textContent =
    state.view === "month" ? "" : `W${weekNumber(state.cursor)}  ${hours}h scheduled`;
}
