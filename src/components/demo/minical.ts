import { dateKey, format } from "./dates";
import { element } from "./dom";
import { eventsOn, periodDays } from "./engine";
import { weekNumber } from "./heading";
import type { State } from "./types";

function arrow(action: string, label: string, text: string) {
  return element("button", { type: "button", "data-action": action, "aria-label": label }, text);
}

export function renderMini(target: HTMLElement, state: State) {
  const today = dateKey(new Date());
  const days = periodDays({ ...state, view: "month" });
  const header = element(
    "div",
    { class: "demo-mini-head" },
    element("strong", {}, format(state.cursor, { month: "long", year: "numeric" })),
    arrow("prevMonth", "Previous month", "‹"),
    arrow("nextMonth", "Next month", "›"),
  );
  const grid = element("div", { class: "demo-mini" }, element("span"));
  for (const day of days.slice(0, 7)) {
    grid.append(element("span", {}, format(day, { weekday: "narrow" })));
  }
  days.forEach((date, index) => {
    if (index % 7 === 0) grid.append(element("span", {}, String(weekNumber(date))));
    const attributes: Record<string, string> = {
      type: "button",
      "data-day": date,
      "aria-label": format(date, { day: "numeric", month: "long" }),
    };
    if (date === today) attributes["aria-current"] = "date";
    if (date === state.cursor) attributes["aria-pressed"] = "true";
    if (date.slice(0, 7) !== state.cursor.slice(0, 7)) attributes.class = "outside";
    const dots = [...new Set(eventsOn(state, date).map((event) => event.calendar))].map((name) =>
      element("i", { class: `cal-${name.toLowerCase()}` }),
    );
    grid.append(
      element("button", attributes, String(Number(date.slice(8))), element("em", {}, ...dots)),
    );
  });
  target.replaceChildren(header, grid);
}
