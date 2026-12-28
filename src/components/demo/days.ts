import { addDays, format, startOfWeek } from "./dates";
import { element } from "./dom";
import { eventsOn } from "./engine";
import type { State } from "./types";

export function renderDays(target: HTMLElement, state: State) {
  const monday = startOfWeek(state.cursor);
  target.hidden = state.view !== "day";
  target.replaceChildren(
    ...Array.from({ length: 7 }, (_, index) => {
      const date = addDays(monday, index);
      const button = element(
        "button",
        { type: "button", "data-day": date },
        element("span", {}, format(date, { weekday: "narrow" })),
        element("b", {}, String(Number(date.slice(8)))),
      );
      button.setAttribute(
        "aria-label",
        format(date, { weekday: "long", day: "numeric", month: "long" }),
      );
      if (date === state.cursor) button.setAttribute("aria-current", "date");
      if (eventsOn(state, date).length) button.classList.add("busy");
      return button;
    }),
  );
}
