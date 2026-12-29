/**
 * Fills the browser window through the top layer. The browser's own full-screen mode would take
 * Escape away from the application, and moving the iframe into a dialog would restart it.
 */
export function enableFullWindow(root: HTMLElement, button: HTMLElement) {
  const label = button.querySelector("[data-full-label]")!;

  const set = (full: boolean) => {
    if (full) {
      root.popover = "manual";
      root.showPopover();
    } else root.popover = null;
    document.documentElement.classList.toggle("demo-full-window", full);
    button.setAttribute("aria-pressed", String(full));
    label.textContent = full ? "Exit full window" : "Full window";
  };

  button.addEventListener("click", () => set(root.popover === null));
  document.addEventListener("focusin", (event) => {
    if (root.popover !== null && !root.contains(event.target as Node)) set(false);
  });
  root.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && root.popover !== null) set(false);
  });
}
