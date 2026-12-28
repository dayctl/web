import { addDays, addMonths, format, startOfWeek, timeLabel } from "./dates";
import { element, find } from "./dom";
import { createPicker } from "./picker";
import { CALENDARS, DAY_END, DAY_START, SLOT } from "./types";

const REMINDERS = ["None", "At time of event", "5 minutes before", "10 minutes before"];
const LONG_REMINDERS = ["30 minutes before", "1 hour before", "1 day before"];

export function createFields(form: HTMLElement, change: (name: string) => void) {
  const root = (name: string) => find(form, `[data-picker="${name}"]`);
  const list = (name: string, values: string[], label: (value: string) => string, dot?: string) =>
    createPicker(root(name), {
      label,
      change: () => change(name),
      choices: (current) =>
        values.map((value) => ({
          value,
          label: label(value),
          current: value === current,
          ...(dot ? { dot: `${dot}${value.toLowerCase()}` } : {}),
        })),
    });
  const times = (from: number, to: number) =>
    Array.from({ length: (to - from) / SLOT + 1 }, (_, index) => String(from + index * SLOT));
  const time = (value: string) => timeLabel(Number(value));
  const date = (name: string) =>
    createPicker(root(name), {
      columns: 7,
      change: () => change(name),
      label: (value) => format(value, { weekday: "short", day: "numeric", month: "short" }),
      head: (shown, show) => {
        const go = (months: number, text: string) => {
          const button = element(
            "button",
            { type: "button", "aria-label": text },
            months < 0 ? "‹" : "›",
          );
          button.addEventListener("click", () => show(addMonths(shown, months)));
          return button;
        };
        const title = element("strong", {}, format(shown, { month: "long", year: "numeric" }));
        return [title, go(-1, "Previous month"), go(1, "Next month")];
      },
      choices: (shown) => {
        const first = startOfWeek(`${shown.slice(0, 8)}01`);
        return Array.from({ length: 42 }, (_, index) => {
          const value = addDays(first, index);
          const label = String(Number(value.slice(8)));
          return {
            value,
            label,
            current: value === shown,
            dim: value.slice(0, 7) !== shown.slice(0, 7),
          };
        });
      },
    });

  return {
    calendar: list("calendar", [...CALENDARS], (value) => value, "cal-"),
    start: list("start", times(DAY_START, DAY_END - SLOT), time),
    end: list("end", times(DAY_START + SLOT, DAY_END), time),
    date: date("date"),
    until: date("until"),
    reminder: list("reminder", [...REMINDERS, ...LONG_REMINDERS], (value) => value),
  };
}
