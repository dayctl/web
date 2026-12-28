import type { Controller } from "./controller";
import { timeLabel } from "./dates";
import { moveEvent, resizeEvent, findEvent } from "./edits";
import { drag } from "./drag";
import { DAY_END, DAY_START, SLOT, type Visual } from "./types";

const COUNT = (DAY_END - DAY_START) / SLOT;

function slotAt(column: HTMLElement, y: number) {
  const box = column.getBoundingClientRect();
  const index = Math.floor(((y - box.top) / box.height) * COUNT);
  return DAY_START + Math.max(0, Math.min(COUNT - 1, index)) * SLOT;
}

const columnAt = (x: number, y: number) =>
  document
    .elementsFromPoint(x, y)
    .find((node): node is HTMLElement => node.matches(".demo-column, .demo-cell"));

export function enablePointer(root: HTMLElement, controller: Controller) {
  const surface = root.querySelector<HTMLElement>("[data-surface]")!;

  surface.addEventListener("dblclick", (event) => {
    const target = event.target as HTMLElement;
    if (target.closest("[data-date]") && !target.closest("button")) controller.run("new");
  });

  return drag(surface, {
    resize(source, edge, y) {
      const state = controller.state();
      const event = findEvent(state, source.dataset.event!)!;
      const column = source.closest<HTMLElement>(".demo-column")!;
      const at = slotAt(column, y);
      const start = edge === "start" ? Math.min(at, event.end - SLOT) : event.start;
      const end = edge === "end" ? Math.max(at + SLOT, event.start + SLOT) : event.end;
      if (!resizeEvent(state, event.id, start, end)) return;
      controller.draw();
      controller.announce(`${event.title}: ${timeLabel(start)} – ${timeLabel(end)}`);
    },
    move(source, x, y, grab) {
      const state = controller.state();
      const column = columnAt(x, y);
      if (!column || !surface.contains(column)) return;
      const event = findEvent(state, source.dataset.event!)!;
      const timed = column.classList.contains("demo-column");
      const start = timed ? slotAt(column, y - grab + 4) : event.start;
      if (!moveEvent(state, event.id, column.dataset.date!, start)) return;
      controller.draw();
      controller.announce(`Moved ${event.title}. Undo to put it back.`);
    },
    point(column, y) {
      const state = controller.state();
      const timed = column.classList.contains("demo-column");
      const slot = timed ? slotAt(column, y) : state.slot;
      const again = column.dataset.date === state.cursor && slot === state.slot;
      Object.assign(state, { cursor: column.dataset.date, slot, selected: null, details: false });
      state.visual = null;
      controller.draw();
      surface.focus({ preventScroll: true });
      return again;
    },
    range(anchor: Visual, x, y, done) {
      const state = controller.state();
      const column = columnAt(x, y);
      if (column && surface.contains(column)) {
        state.cursor = column.dataset.date!;
        if (column.classList.contains("demo-column")) state.slot = slotAt(column, y);
      }
      state.visual = done ? null : anchor;
      controller.draw();
      if (done) controller.create(anchor);
    },
    anchor: () => {
      const { cursor, slot, view } = controller.state();
      return { mode: view === "month" ? "visualLine" : "visual", date: cursor, slot };
    },
    create: () => controller.create(),
  });
}
