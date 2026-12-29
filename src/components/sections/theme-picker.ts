import { announceTheme, onTheme, THEME_CHOSEN, THEME_SHOWN } from "../product/demo-events";
import { transition } from "../../lib/transition";

function mount(root: HTMLElement) {
  const inputs = [...root.querySelectorAll<HTMLInputElement>("input")];
  const paint = (input: HTMLInputElement) =>
    root.setAttribute("style", input.closest("label")!.getAttribute("style")!);

  root.addEventListener("change", (event) => {
    const input = event.target as HTMLInputElement;
    transition(() => paint(input));
    announceTheme(THEME_CHOSEN, input.value);
  });
  onTheme(THEME_SHOWN, (theme) => {
    const input = inputs.find(({ value }) => value === theme);
    if (!input || input.checked) return;
    input.checked = true;
    paint(input);
  });

  const restored = inputs.find(({ checked }) => checked);
  if (restored) {
    paint(restored);
    if (!restored.defaultChecked) announceTheme(THEME_CHOSEN, restored.value);
  }
}

document.querySelectorAll<HTMLElement>("[data-theme-picker]").forEach(mount);
