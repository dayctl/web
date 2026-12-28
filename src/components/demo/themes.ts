import themes from "../../data/themes.json";

const STORE = "dayctl-calendar-mode";

export function transition(update: () => void) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const run = () => {
    document.documentElement.classList.add("theming");
    update();
    void document.documentElement.offsetWidth;
    document.documentElement.classList.remove("theming");
  };
  if (still || !document.startViewTransition) run();
  else document.startViewTransition(run);
}

const read = () => {
  try {
    return localStorage.getItem(STORE);
  } catch {
    return null;
  }
};

const write = (value: string | null) => {
  try {
    if (value) localStorage.setItem(STORE, value);
    else localStorage.removeItem(STORE);
  } catch {
    return;
  }
};

export function enableThemes(root: HTMLElement) {
  const inputs = (name: string) => [
    ...root.querySelectorAll<HTMLInputElement>(`input[name="${name}"]`),
  ];
  const chosen = (name: string) => inputs(name).find((input) => input.checked)?.value ?? "";
  const check = (name: string, value: string) =>
    inputs(name).forEach((input) => (input.checked = input.value === value));
  let mode = read();

  const apply = () => {
    const theme = themes.find((item) => item.id === chosen("theme-id")) ?? themes[0]!;
    for (const [token, light] of Object.entries(theme.light)) {
      const dark = theme.dark[token as keyof typeof theme.dark];
      root.style.setProperty(`--t-${token}`, `light-dark(${light}, ${dark})`);
    }
    const accent = chosen("accent");
    if (accent !== "theme") {
      root.style.setProperty("--t-accent", accent);
      root.style.setProperty("--t-accent-foreground", "#ffffff");
    }
    if (mode) root.dataset.mode = mode;
    else delete root.dataset.mode;
    check("mode", mode ?? document.documentElement.dataset.theme ?? "light");
    root.querySelector("[data-theme-name]")!.textContent = theme.label;
  };
  const choose = (value: string | null) => {
    mode = value;
    write(value);
  };
  const reset = () => {
    check("theme-id", "default");
    check("accent", "theme");
    choose(null);
    transition(apply);
  };

  root.addEventListener("change", (event) => {
    const { name, value } = event.target as HTMLInputElement;
    if (name === "mode") choose(value);
    if (["theme-id", "accent", "mode"].includes(name)) transition(apply);
  });
  root.addEventListener("demo:theme", (event) => {
    check("theme-id", (event as CustomEvent<string>).detail);
    transition(apply);
  });
  root.querySelector("[data-reset]")?.addEventListener("click", reset);
  new MutationObserver(apply).observe(document.documentElement, {
    attributeFilter: ["data-theme"],
  });
  apply();
}
