export type View = "day" | "week" | "month";
export type Keymap = "standard" | "vim";
export type CalendarName = "Personal" | "Work" | "Projects";

export const CALENDARS: readonly CalendarName[] = ["Personal", "Work", "Projects"];

export const ACTIONS = [
  "prevDay",
  "nextDay",
  "prevSlot",
  "nextSlot",
  "prevPeriod",
  "nextPeriod",
  "prevMonth",
  "nextMonth",
  "startMonth",
  "endMonth",
  "firstSlot",
  "lastSlot",
  "today",
  "day",
  "week",
  "month",
  "new",
  "open",
  "edit",
  "delete",
  "copy",
  "paste",
  "undo",
  "visual",
  "visualLine",
  "palette",
  "close",
] as const;

export type Action = (typeof ACTIONS)[number];

export interface Draft {
  title: string;
  calendar: CalendarName;
  date: string;
  until: string;
  start: number;
  end: number;
  allDay: boolean;
  reminder: string;
  location: string;
  notes: string;
}

export interface DemoEvent extends Draft {
  id: string;
}

export interface Visual {
  mode: "visual" | "visualLine";
  date: string;
  slot: number;
}

export interface State {
  view: View;
  cursor: string;
  slot: number;
  selected: string | null;
  events: DemoEvent[];
  hidden: CalendarName[];
  visual: Visual | null;
  clipboard: Draft | null;
  confirming: boolean;
  details: boolean;
  undo: Pick<DemoEvent, "id" | "date" | "until" | "start" | "end"> | null;
}

export const DAY_START = 7 * 60;
export const DAY_END = 22 * 60;
export const SLOT = 15;
