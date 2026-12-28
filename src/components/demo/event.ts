import { timeLabel } from "./dates";
import { element } from "./dom";
import type { DemoEvent, State } from "./types";

export function eventButton(state: State, event: DemoEvent, compact = false): HTMLButtonElement {
  const time = event.allDay ? "All day" : timeLabel(event.start);
  const range = event.allDay ? time : `${time} to ${timeLabel(event.end)}`;
  return element(
    "button",
    {
      type: "button",
      class: `demo-event cal-${event.calendar.toLowerCase()}`,
      "data-event": event.id,
      "aria-pressed": String(state.selected === event.id),
      "aria-label": `${event.title}, ${range}, ${event.calendar}`,
    },
    element("strong", {}, event.title),
    element("span", {}, compact ? time : `${time} – ${timeLabel(event.end)}`),
  );
}
