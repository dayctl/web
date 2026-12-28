import { dateKey, format } from "./dates";
import { element } from "./dom";
import { eventsOn, periodDays } from "./engine";
import { eventButton } from "./event";
import type { State } from "./types";

const VISIBLE = 2;

export function renderMonth(state: State): HTMLElement {
  const days = periodDays(state);
  const today = dateKey(new Date());
  const grid = element("div", { class: "demo-month" });
  for (const date of days.slice(0, 7)) {
    grid.append(element("span", { class: "demo-weekday" }, format(date, { weekday: "short" })));
  }
  for (const date of days) {
    const events = eventsOn(state, date);
    const classes = ["demo-cell"];
    if (date.slice(0, 7) !== state.cursor.slice(0, 7)) classes.push("outside");
    if (date === state.cursor) classes.push("at-cursor");
    const number: Record<string, string> = {
      type: "button",
      class: "demo-date",
      "data-day": date,
      "aria-label": format(date, { day: "numeric", month: "long" }),
    };
    if (date === today) number["aria-current"] = "date";
    const cell = element(
      "div",
      { class: classes.join(" "), "data-date": date },
      element("button", number, String(Number(date.slice(8)))),
      ...events.slice(0, VISIBLE).map((event) => eventButton(state, event, true)),
    );
    if (events.length > VISIBLE) {
      const more = { type: "button", class: "demo-more", "data-more": date };
      cell.append(element("button", more, `+${events.length - VISIBLE} more`));
    }
    grid.append(cell);
  }
  return grid;
}
