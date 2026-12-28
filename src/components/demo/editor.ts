import { find } from "./dom";
import { createFields } from "./fields";
import { placeNear } from "./place";
import { DAY_END, DAY_START, SLOT, type CalendarName, type Draft } from "./types";

export function createEditor(root: HTMLElement, save: (draft: Draft, id: string | null) => void) {
  const dialog = find<HTMLDialogElement>(root, "[data-editor]");
  const form = find<HTMLFormElement>(dialog, "form");
  const input = <T extends HTMLElement = HTMLInputElement>(name: string) =>
    find<T>(form, `[name="${name}"]`);
  const allDay = input("allDay");
  let editing: string | null = null;
  let length = 60;

  const fields = createFields(form, (name) => {
    const start = Number(fields.start.value);
    if (name === "start") fields.end.set(String(Math.min(DAY_END, start + length)));
    if (name === "end" && Number(fields.end.value) <= start) {
      fields.start.set(String(Math.max(DAY_START, Number(fields.end.value) - length)));
    }
    if (fields.until.value < fields.date.value) {
      if (name === "until") fields.date.set(fields.until.value);
      else fields.until.set(fields.date.value);
    }
    length = Math.max(SLOT, Number(fields.end.value) - Number(fields.start.value));
  });
  const toggle = () => (find(form, "[data-timed]").hidden = allDay.checked);

  allDay.addEventListener("change", toggle);
  find(form, "[data-cancel]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => event.target === dialog && dialog.close());
  form.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || !(event.metaKey || event.ctrlKey)) return;
    event.preventDefault();
    form.requestSubmit();
  });
  form.addEventListener("submit", () => {
    const start = Number(fields.start.value);
    const end = Number(fields.end.value);
    const oneDay = fields.date.value === fields.until.value;
    save(
      {
        title: input("title").value.trim() || "Untitled event",
        calendar: fields.calendar.value as CalendarName,
        date: fields.date.value,
        until: fields.until.value,
        start,
        end: oneDay && end <= start ? start + SLOT : end,
        allDay: allDay.checked,
        reminder: fields.reminder.value,
        location: input("location").value.trim(),
        notes: input<HTMLTextAreaElement>("notes").value.trim(),
      },
      editing,
    );
  });

  return {
    open(draft: Draft, id: string | null) {
      editing = id;
      length = Math.max(SLOT, draft.end - draft.start);
      input("title").value = draft.title;
      input("location").value = draft.location;
      input<HTMLTextAreaElement>("notes").value = draft.notes;
      allDay.checked = draft.allDay;
      fields.calendar.set(draft.calendar);
      fields.date.set(draft.date);
      fields.until.set(draft.until);
      fields.start.set(String(draft.start));
      fields.end.set(String(draft.end));
      fields.reminder.set(draft.reminder);
      find(form, "[data-save]").textContent = id ? "Save changes" : "Create event";
      toggle();
      dialog.showModal();
      placeNear(
        dialog,
        root.querySelector(id ? `[data-event="${id}"]` : "[data-cursor], .demo-selection"),
      );
      input("title").focus();
      if (id) input("title").select();
    },
  };
}
