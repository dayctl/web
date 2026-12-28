import { format, timeLabel } from "./dates";
import { element, find } from "./dom";
import { findEvent } from "./edits";
import { placeNear } from "./place";
import type { DemoEvent, State } from "./types";

function when(event: DemoEvent) {
  const day = (key: string) => format(key, { weekday: "short", day: "numeric", month: "short" });
  const dates =
    event.date === event.until ? day(event.date) : `${day(event.date)} – ${day(event.until)}`;
  if (event.allDay) return `${dates}, all day`;
  return `${dates}, ${timeLabel(event.start)} – ${timeLabel(event.end)}`;
}

export function renderDetails(root: HTMLElement, state: State) {
  const panel = find(root, "[data-details]");
  const event = state.details ? findEvent(state, state.selected) : undefined;
  panel.hidden = !event;
  if (!event) return;
  find(panel, "h3").textContent = event.title;
  find(panel, "i").className = `dot cal-${event.calendar.toLowerCase()}`;
  const reminder = event.reminder === "None" ? "" : `Reminder ${event.reminder.toLowerCase()}`;
  const lines = [when(event), event.calendar, reminder, event.location, event.notes];
  find(panel, "[data-lines]").replaceChildren(
    ...lines.filter(Boolean).map((line) => element("p", {}, line)),
  );
  find(panel, "[data-actions]").hidden = state.confirming;
  find(panel, "[data-confirmation]").hidden = !state.confirming;
  placeNear(panel, root.querySelector(`[data-surface] [data-event="${event.id}"]`));
}
