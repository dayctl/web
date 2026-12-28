import { element } from "./dom";

export interface Choice {
  value: string;
  label: string;
  dot?: string;
  current?: boolean;
  dim?: boolean;
}

export interface Picker {
  value: string;
  set: (value: string) => void;
}

interface Options {
  choices: (value: string) => Choice[];
  label: (value: string) => string;
  head?: (value: string, show: (value: string) => void) => Node[];
  columns?: number;
  change?: () => void;
}

export function createPicker(
  root: HTMLElement,
  { choices, label, head, columns = 1, change }: Options,
): Picker {
  const button = root.querySelector<HTMLButtonElement>(".picker-value")!;
  const menu = root.querySelector<HTMLElement>(".picker-menu")!;
  const picker: Picker = {
    value: "",
    set(value) {
      picker.value = value;
      const dot = choices(value).find((item) => item.value === value)?.dot;
      button.replaceChildren(...(dot ? [element("i", { class: `dot ${dot}` })] : []), label(value));
      button.setAttribute("aria-label", `${button.dataset.label}: ${label(value)}`);
    },
  };
  const items = () => [...menu.querySelectorAll<HTMLButtonElement>("[data-value]")];
  const show = (shown: string) => {
    const options = choices(shown).map((choice) => {
      const item = element("button", { type: "button", "data-value": choice.value }, choice.label);
      if (choice.dot) item.prepend(element("i", { class: `dot ${choice.dot}` }));
      if (choice.dim) item.classList.add("dim");
      if (choice.current) item.setAttribute("aria-current", "true");
      item.addEventListener("click", () => {
        picker.set(choice.value);
        menu.hidePopover();
        button.focus();
        change?.();
      });
      return item;
    });
    menu.classList.toggle("grid", columns > 1);
    menu.replaceChildren(...(head?.(shown, show) ?? []), ...options);
  };
  const open = () => {
    show(picker.value);
    menu.showPopover();
    const box = button.getBoundingClientRect();
    const height = menu.offsetHeight;
    const below = box.bottom + 4 + height < innerHeight;
    menu.style.top = `${below ? box.bottom + 4 : Math.max(8, box.top - height - 4)}px`;
    menu.style.left = `${Math.max(8, Math.min(box.left, innerWidth - menu.offsetWidth - 8))}px`;
    const chosen = items().find((item) => item.getAttribute("aria-current")) ?? items()[0];
    chosen?.focus({ preventScroll: true });
    if (columns === 1) chosen?.scrollIntoView({ block: "center" });
  };

  button.addEventListener("click", open);
  menu.addEventListener("keydown", (event) => {
    const steps: Record<string, number> = { ArrowDown: columns, ArrowUp: -columns };
    if (columns > 1) Object.assign(steps, { ArrowRight: 1, ArrowLeft: -1 });
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    const all = items();
    const at = all.indexOf(document.activeElement as HTMLButtonElement);
    all[Math.max(0, Math.min(all.length - 1, at + step))]?.focus();
  });
  return picker;
}
