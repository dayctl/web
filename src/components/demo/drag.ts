import type { Visual } from "./types";

export interface Gestures {
  resize: (source: HTMLElement, edge: string, y: number) => void;
  move: (source: HTMLElement, x: number, y: number, grab: number) => void;
  point: (column: HTMLElement, y: number) => boolean;
  range: (anchor: Visual, x: number, y: number, done: boolean) => void;
  anchor: () => Visual;
  create: () => void;
}

export function drag(surface: HTMLElement, gestures: Gestures) {
  let justDragged = false;

  surface.addEventListener("pointerdown", (down) => {
    const target = down.target as HTMLElement;
    const column = target.closest<HTMLElement>(".demo-column, .demo-cell");
    const source = target.closest<HTMLElement>("[data-event]");
    if (down.button !== 0 || (!column && !source)) return;
    if (!source && target.closest("button")) return;
    const touch = down.pointerType === "touch";
    if (touch) return;
    const edge = target.dataset.edge;
    const grab = source ? down.clientY - source.getBoundingClientRect().top : 0;
    let anchor: Visual | null = null;
    if (!source) {
      gestures.point(column!, down.clientY);
      anchor = gestures.anchor();
      down.preventDefault();
    }
    const height = source?.offsetHeight ?? 0;
    const restore = source?.getAttribute("style") ?? "";
    let moved = false;

    const move = (event: PointerEvent) => {
      moved ||= Math.hypot(event.clientX - down.clientX, event.clientY - down.clientY) > 4;
      if (!moved) return;
      if (anchor) return gestures.range(anchor, event.clientX, event.clientY, false);
      source!.classList.add("dragging");
      const dx = event.clientX - down.clientX;
      const dy = event.clientY - down.clientY;
      if (!edge) source!.style.translate = `${dx}px ${dy}px`;
      else source!.style.height = `${Math.max(8, height + (edge === "end" ? dy : -dy))}px`;
      if (edge === "start") source!.style.translate = `0 ${dy}px`;
    };
    const stop = () => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", stop);
      source?.classList.remove("dragging");
    };
    const up = (event: PointerEvent) => {
      stop();
      if (!moved) return;
      justDragged = true;
      window.setTimeout(() => (justDragged = false));
      if (anchor) gestures.range(anchor, event.clientX, event.clientY, true);
      else if (edge) gestures.resize(source!, edge, event.clientY);
      else gestures.move(source!, event.clientX, event.clientY, grab);
      if (source?.isConnected) source.setAttribute("style", restore);
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", stop);
  });

  surface.addEventListener("click", (event) => {
    const target = event.target as HTMLElement;
    const column = target.closest<HTMLElement>(".demo-column, .demo-cell");
    if (!column || target.closest("button") || (event as PointerEvent).pointerType !== "touch")
      return;
    if (gestures.point(column, event.clientY)) gestures.create();
  });

  return () => justDragged;
}
