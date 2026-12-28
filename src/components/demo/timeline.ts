import { format, timeLabel } from "./dates";
import { element } from "./dom";
import { eventsOn } from "./engine";
import type { State } from "./types";

export function renderTimeline(target: HTMLElement, state: State) {
  const events = eventsOn(state, state.cursor);
  const items = events.slice(0, 3).map((event) =>
    element(
      "button",
      {
        type: "button",
        class: `demo-timeline cal-${event.calendar.toLowerCase()}`,
        "data-event": event.id,
      },
      element("strong", {}, event.title),
      element(
        "span",
        {},
        event.allDay ? "All day" : `${timeLabel(event.start)} – ${timeLabel(event.end)}`,
      ),
    ),
  );
  const heading = element("p", {}, format(state.cursor, { weekday: "long", day: "numeric" }));
  target.replaceChildren(heading, ...(items.length ? items : [element("span", {}, "No events")]));
}
