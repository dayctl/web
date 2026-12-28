import { renderDays } from "./days";
import { renderDetails } from "./details";
import { find } from "./dom";
import { renderHeading } from "./heading";
import { renderMini } from "./minical";
import { renderMonth } from "./month";
import { renderStatus } from "./status";
import { renderTimeGrid } from "./timegrid";
import { renderTimeline } from "./timeline";
import type { State } from "./types";

function reveal(surface: HTMLElement) {
  const target = surface.querySelector<HTMLElement>("[data-cursor], .at-cursor");
  if (!target) return;
  const box = surface.getBoundingClientRect();
  const at = target.getBoundingClientRect();
  if (at.bottom > box.bottom) surface.scrollTop += at.bottom - box.bottom + 24;
  if (at.top < box.top + 40) surface.scrollTop -= box.top + 40 - at.top;
  if (at.right > box.right) surface.scrollLeft += at.right - box.right;
  if (at.left < box.left + 48) surface.scrollLeft -= box.left + 48 - at.left;
}

export function render(root: HTMLElement, state: State) {
  const surface = find(root, "[data-surface]");
  const active = document.activeElement as HTMLElement | null;
  const held = surface.contains(active) && active !== surface;
  const { scrollTop, scrollLeft } = surface;
  const view = state.view === "month" ? renderMonth(state) : renderTimeGrid(state);
  if (surface.dataset.view !== state.view) view.classList.add("enter");
  surface.dataset.view = state.view;
  surface.replaceChildren(view);
  Object.assign(surface, { scrollTop, scrollLeft });
  reveal(surface);
  if (held) {
    const id = active?.dataset.event;
    const next = id ? surface.querySelector<HTMLElement>(`[data-event="${id}"]`) : null;
    (next ?? surface).focus({ preventScroll: true });
  }
  renderHeading(root, state);
  renderMini(find(root, "[data-mini]"), state);
  renderTimeline(find(root, "[data-timeline]"), state);
  root.querySelectorAll<HTMLInputElement>('input[name="view"]').forEach((input) => {
    input.checked = input.value === state.view;
  });
  renderDays(find(root, "[data-days]"), state);
  renderStatus(root, state);
  renderDetails(root, state);
}
