import { dateKey, format, timeLabel } from "./dates";
import { element } from "./dom";
import { eventsOn, periodDays, segment } from "./engine";
import { eventButton } from "./event";
import { columns } from "./layout";
import { selectedRange } from "./selection";
import { DAY_END, DAY_START, SLOT } from "./types";
import type { State } from "./types";

const place = (node: HTMLElement, from: number, to: number) => {
  node.style.setProperty("--top", String((from - DAY_START) / SLOT));
  node.style.setProperty("--length", String((to - from) / SLOT));
  return node;
};

function dayColumn(state: State, date: string): HTMLElement {
  const column = element("div", { class: "demo-column", "data-date": date });
  const range = selectedRange(state, date);
  if (range) {
    const label = `${timeLabel(range[0])} – ${timeLabel(range[1])}`;
    column.append(place(element("i", { class: "demo-selection" }, label), ...range));
  } else if (date === state.cursor) {
    const cursor = element("i", { class: "demo-cursor", "data-cursor": "" });
    cursor.append(element("span", {}, timeLabel(state.slot)));
    column.append(place(cursor, state.slot, state.slot + SLOT));
  }
  const now = new Date();
  const minutes = now.getHours() * 60 + now.getMinutes();
  if (date === dateKey(now) && minutes >= DAY_START && minutes < DAY_END) {
    const line = element("i", { class: "demo-now" }, element("span", {}, timeLabel(minutes)));
    column.append(place(line, minutes, minutes));
  }
  const timed = eventsOn(state, date).filter((event) => !event.allDay);
  const spans = timed.map((event) => ({ event, span: segment(event, date) }));
  for (const [{ event, span }, [index, total]] of columns(spans)) {
    const button = eventButton(state, event);
    button.classList.toggle("short", span[1] - span[0] <= 30);
    place(button, ...span);
    button.style.left = `${(index / total) * 100}%`;
    button.style.width = `${100 / total}%`;
    for (const edge of ["start", "end"]) {
      if (event.date === event.until) {
        button.append(element("i", { class: "demo-resize", "data-edge": edge }));
      }
    }
    column.append(button);
  }
  return column;
}

function allDayCell(state: State, date: string): HTMLElement {
  const cell = element("div", { class: "demo-allday", "data-date": date });
  if (state.visual?.mode === "visualLine" && selectedRange(state, date)) {
    cell.classList.add("selected");
  }
  for (const event of eventsOn(state, date).filter((item) => item.allDay)) {
    cell.append(eventButton(state, event, true));
  }
  return cell;
}

export function renderTimeGrid(state: State): HTMLElement {
  const days = periodDays(state);
  const today = dateKey(new Date());
  const grid = element("div", { class: `demo-grid demo-${state.view}` });
  grid.style.setProperty("--days", String(days.length));
  grid.append(element("span", { class: "demo-corner" }));
  for (const date of days) {
    const attributes: Record<string, string> = {
      type: "button",
      class: "demo-day-name",
      "data-day": date,
    };
    if (date === today) attributes["aria-current"] = "date";
    const weekday = format(date, { weekday: "short" });
    const number = element("b", {}, String(Number(date.slice(8))));
    grid.append(element("button", attributes, `${weekday} `, number));
  }
  grid.append(element("span", { class: "demo-allday-label" }, "all-day"));
  grid.append(...days.map((date) => allDayCell(state, date)));
  const gutter = element("div", { class: "demo-gutter", "aria-hidden": "true" });
  for (let time = DAY_START; time < DAY_END; time += 60) {
    gutter.append(element("span", {}, timeLabel(time)));
  }
  grid.append(gutter, ...days.map((date) => dayColumn(state, date)));
  return grid;
}
