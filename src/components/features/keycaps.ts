const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const STORE = "dayctl-auto-keys";
const STEPS: Record<string, [number, number]> = {
  left: [-1, 0],
  right: [1, 0],
  up: [0, -1],
  down: [0, 1],
};
const ARROWS: Record<string, string> = {
  ArrowLeft: "h",
  ArrowDown: "j",
  ArrowUp: "k",
  ArrowRight: "l",
};
const FIELDS =
  "input:not([type=radio], [type=checkbox]), textarea, select, [contenteditable], dialog, [popover]";
const ELSEWHERE = `${FIELDS}, [data-demo]`;

function mount(root: HTMLElement) {
  const cursor = root.querySelector<HTMLElement>("[data-cursor]")!;
  const status = root.querySelector("[data-position]")!;
  const auto = root.querySelector<HTMLInputElement>("[data-auto]")!;
  let day = 2;
  let slot = 2;
  let visible = false;

  const button = (key: string) => root.querySelector<HTMLButtonElement>(`[data-key="${key}"]`);
  const move = (target: HTMLButtonElement) => {
    const [dx, dy] = STEPS[target.dataset.move!]!;
    day = Math.max(0, Math.min(4, day + dx));
    slot = Math.max(0, Math.min(5, slot + dy));
    cursor.style.translate = `${day * 100}% ${slot * 100}%`;
    status.textContent = `${DAYS[day]}, ${9 + slot}:00`;
    target.classList.add("pressed");
  };
  const release = (target: HTMLButtonElement | null) =>
    window.setTimeout(() => target?.classList.remove("pressed"), 90);

  root.addEventListener("click", (event) => {
    const target = (event.target as HTMLElement).closest("button");
    if (!target) return;
    target.focus({ preventScroll: true });
    move(target);
    release(target);
  });

  const left = (element: HTMLElement) => {
    const window = element.closest("[data-demo]")?.querySelector(".demo-window");
    return visible && !!window && window.getBoundingClientRect().bottom < innerHeight / 3;
  };
  const press = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
    const from = event.target as HTMLElement;
    const inside = root.contains(from);
    if (!inside) {
      const busy = left(from) ? from.closest(FIELDS) : from.closest(ELSEWHERE);
      if (!auto.checked || !visible || busy || document.querySelector("dialog[open]")) return;
    }
    const target = button((inside && ARROWS[event.key]) || event.key.toLowerCase());
    if (!target) return;
    event.preventDefault();
    if (!inside) event.stopPropagation();
    move(target);
  };
  document.addEventListener("keydown", press, true);
  document.addEventListener("keyup", (event) =>
    release(button(ARROWS[event.key] ?? event.key.toLowerCase())),
  );
  window.addEventListener("blur", () =>
    root.querySelectorAll(".pressed").forEach((key) => key.classList.remove("pressed")),
  );

  new IntersectionObserver(
    ([entry]) => {
      visible = entry!.intersectionRatio >= 0.6;
    },
    { threshold: [0, 0.6] },
  ).observe(root);

  try {
    auto.checked = localStorage.getItem(STORE) !== "off";
  } catch {
    auto.checked = true;
  }
  auto.addEventListener("change", () => {
    try {
      localStorage.setItem(STORE, auto.checked ? "on" : "off");
    } catch {
      return;
    }
  });
}

document.querySelectorAll<HTMLElement>("[data-keycaps]").forEach(mount);

export {};
