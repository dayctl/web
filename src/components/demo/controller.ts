import { bindings } from "./bindings";
import { createState } from "./data";
import { timeLabel } from "./dates";
import { find } from "./dom";
import { createEditor } from "./editor";
import { addEvent, findEvent, paste, removeEvent } from "./edits";
import { apply, eventAtCursor } from "./engine";
import { commandList } from "./commands";
import { createPalette } from "./palette";
import { render } from "./render";
import { selectionDraft } from "./selection";
import { ACTIONS, type Action, type Keymap, type Visual } from "./types";

export function createController(root: HTMLElement) {
  let state = createState();
  const surface = find(root, "[data-surface]");
  const narrow = matchMedia("(max-width: 40rem)");
  const keymap = () => root.dataset.keymap as Keymap;
  const draw = () => {
    if (narrow.matches && state.view === "week") state.view = "day";
    render(root, state);
  };
  const announce = (text: string) => (find(root, "[data-status]").textContent = text);
  const focus = () => surface.focus({ preventScroll: true });

  const editor = createEditor(root, (draft, id) => {
    const event = findEvent(state, id);
    if (event) Object.assign(event, draft);
    else addEvent(state, draft);
    state.details = false;
    draw();
    focus();
    announce(`${event ? "Saved" : "Created"} ${draft.title}`);
  });
  const create = (anchor: Visual | null = state.visual) => {
    editor.open(selectionDraft(state, anchor), null);
    state.visual = null;
    draw();
  };
  const select = (id: string) => {
    const event = findEvent(state, id);
    if (!event) return;
    Object.assign(state, { selected: id, visual: null, details: true, confirming: false });
    if (!event.allDay) Object.assign(state, { cursor: event.date, slot: event.start });
    draw();
  };
  const reset = () => {
    state = createState();
    root.querySelectorAll<HTMLInputElement>("[name=visible]").forEach((input) => {
      input.checked = true;
    });
    draw();
    announce("Calendar reset");
  };

  const onEvent: Partial<Record<Action, (id: string) => void>> = {
    edit: (id) => editor.open(findEvent(state, id)!, id),
    delete: (id) => {
      Object.assign(state, { selected: id, details: true, confirming: true });
      draw();
      root.querySelector<HTMLElement>("[data-confirm]")?.focus();
    },
    copy: (id) => {
      state.clipboard = { ...findEvent(state, id)! };
      announce(`Copied ${state.clipboard.title}`);
    },
  };

  const run = (action: Action) => {
    const target = findEvent(state, state.selected) ?? eventAtCursor(state);
    if (action === "palette") openPalette();
    else if (action === "new") create();
    else if (action === "open") {
      if (state.visual || !target) create();
      else select(target.id);
    } else if (onEvent[action]) {
      if (target) onEvent[action](target.id);
      else announce("No event selected");
    } else if (action === "paste") {
      const event = paste(state);
      draw();
      announce(event ? `Pasted ${event.title} at ${timeLabel(event.start)}` : "Nothing to paste");
    } else {
      const undone = action === "undo" && !state.undo;
      apply(state, action);
      draw();
      const label = bindings(keymap()).find((item) => item.action === action)?.label;
      announce(undone ? "Nothing to undo" : (label ?? ""));
    }
  };

  const setKeymap = (value: Keymap) => {
    root.dataset.keymap = value;
    state.visual = null;
    draw();
    announce(value === "vim" ? "Vim keys on" : "Vim keys off");
  };
  const openPalette = createPalette(root, () =>
    commandList(root, state, { run, setKeymap, select, reset }),
  );

  return {
    draw,
    run,
    reset,
    select,
    create,
    announce,
    keymap,
    setKeymap,
    state: () => state,
    remove(id: string) {
      const title = findEvent(state, id)?.title;
      removeEvent(state, id);
      draw();
      focus();
      announce(`Deleted ${title}`);
    },
    isAction: (value: string | undefined): value is Action => ACTIONS.includes(value as Action),
  };
}

export type Controller = ReturnType<typeof createController>;
