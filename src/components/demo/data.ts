import { addDays, dateKey, startOfWeek } from "./dates";
import type { CalendarName, DemoEvent, Draft, State } from "./types";

type Template = [day: number, start: number, end: number, calendar: CalendarName, title: string];

const WEEK: Template[] = [
  [0, 540, 570, "Work", "Standup"],
  [0, 600, 750, "Projects", "Deep work"],
  [0, 1080, 1170, "Personal", "Bouldering"],
  [1, 600, 690, "Work", "Planning"],
  [1, 780, 870, "Projects", "Release notes"],
  [1, 960, 1020, "Work", "1:1 with Alex"],
  [2, 450, 510, "Personal", "Morning run"],
  [2, 750, 810, "Personal", "Coffee with Maya"],
  [2, 840, 900, "Work", "User interview"],
  [3, 585, 720, "Projects", "Prototype"],
  [3, 840, 900, "Work", "Retrospective"],
  [4, 600, 690, "Personal", "Slow breakfast"],
  [4, 900, 990, "Work", "Design review"],
  [5, 570, 660, "Personal", "Farmers market"],
  [5, 780, 960, "Projects", "Side project"],
  [6, 720, 780, "Personal", "Call parents"],
];

export const emptyDraft = (date: string, start: number): Draft => ({
  title: "",
  calendar: "Personal",
  date,
  until: date,
  start,
  end: Math.min(start + 60, 22 * 60),
  allDay: false,
  reminder: "None",
  location: "",
  notes: "",
});

export function createState(now = new Date()): State {
  const today = dateKey(now);
  const monday = startOfWeek(today);
  const events: DemoEvent[] = [];
  for (let week = -5; week <= 6; week += 1) {
    WEEK.forEach(([day, start, end, calendar, title], index) => {
      if (week !== 0 && (index + week + 7) % 3 === 0) return;
      const draft = emptyDraft(addDays(monday, week * 7 + day), start);
      events.push({ ...draft, id: `${week}-${index}`, title, calendar, end });
    });
  }
  return {
    view: "week",
    cursor: today,
    slot: 840,
    selected: null,
    events,
    hidden: [],
    visual: null,
    clipboard: null,
    confirming: false,
    details: false,
    undo: null,
  };
}
