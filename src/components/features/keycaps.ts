const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const LAST_SLOT = 5;
const STEPS: Record<string, [number, number]> = {
  h: [-1, 0],
  j: [0, 1],
  k: [0, -1],
  l: [1, 0],
};
const ARROWS: Record<string, string> = {
  ArrowLeft: "h",
  ArrowDown: "j",
  ArrowUp: "k",
  ArrowRight: "l",
};
const keyOf = (event: KeyboardEvent) => ARROWS[event.key] ?? event.key.toLowerCase();

function mount(root: HTMLElement) {
  const cursor = root.querySelector<HTMLElement>("[data-cursor]")!;
  const status = root.querySelector("[data-position]")!;
  const button = (key: string) => root.querySelector<HTMLButtonElement>(`[data-key="${key}"]`);
  const release = () =>
    root.querySelectorAll(".pressed").forEach((key) => key.classList.remove("pressed"));
  let day = 2;
  let slot = 2;

  const move = (key: string) => {
    const [dx, dy] = STEPS[key]!;
    day = Math.max(0, Math.min(DAYS.length - 1, day + dx));
    slot = Math.max(0, Math.min(LAST_SLOT, slot + dy));
    cursor.style.translate = `${day * 100}% ${slot * 100}%`;
    status.textContent = `${DAYS[day]}, ${9 + slot}:00`;
  };

  root.addEventListener("click", (event) => {
    const target = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-key]");
    if (!target) return;
    target.focus({ preventScroll: true });
    move(target.dataset.key!);
  });
  root.addEventListener("keydown", (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const target = button(keyOf(event));
    if (!target) return;
    event.preventDefault();
    target.classList.add("pressed");
    move(target.dataset.key!);
  });
  root.addEventListener("keyup", release);
  root.addEventListener("focusout", release);
}

document.querySelectorAll<HTMLElement>("[data-keycaps]").forEach(mount);

export {};
