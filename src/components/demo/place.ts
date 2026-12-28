export function placeNear(panel: HTMLElement, anchor: Element | null) {
  const box = (anchor ?? panel.closest("[data-demo]")!).getBoundingClientRect();
  const width = panel.offsetWidth;
  const height = panel.offsetHeight;
  const right = box.right + 8;
  const beside = right + width < innerWidth - 8 ? right : box.left - width - 8;
  const x = anchor && beside > 8 ? beside : (innerWidth - width) / 2;
  const y = anchor ? Math.min(box.top, innerHeight - height - 8) : (innerHeight - height) / 2;
  const origin = panel.offsetParent?.getBoundingClientRect();
  const low = origin ? Math.min(y, origin.bottom - height - 8) : y;
  panel.style.setProperty("--x", `${x - (origin?.left ?? 0)}px`);
  panel.style.setProperty("--y", `${Math.max(8, low) - (origin?.top ?? 0)}px`);
}
