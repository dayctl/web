export function enableFullscreen(root: HTMLElement) {
  const button = root.querySelector<HTMLButtonElement>("[data-full]")!;
  const appearance = root.querySelector<HTMLButtonElement>("[data-appearance]")!;
  const dock = root.querySelector<HTMLElement>(".demo-dock")!;
  const home = root.parentElement!;
  const dialog = home.querySelector<HTMLDialogElement>("[data-full-dialog]")!;

  appearance.addEventListener("click", () => dock.togglePopover());
  button.addEventListener("click", () => {
    if (dialog.open) return dialog.close();
    home.style.minHeight = `${home.offsetHeight}px`;
    dock.popover = "auto";
    dialog.append(root);
    dialog.showModal();
    button.setAttribute("aria-label", "Exit full screen");
    button.focus();
  });
  dialog.addEventListener("close", () => {
    dock.removeAttribute("popover");
    home.prepend(root);
    home.style.minHeight = "";
    button.setAttribute("aria-label", "Full screen");
    button.focus({ preventScroll: true });
  });
}
