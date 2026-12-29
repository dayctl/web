import { announceTheme, onTheme, THEME_CHOSEN, THEME_SHOWN } from "./demo-events";
import { enableFullWindow } from "./full-window";

type Message =
  | { type: "dayctl-demo:ready" | "dayctl-demo:leave" }
  | { type: "dayctl-demo:scroll"; left: number; top: number }
  | {
      type: "dayctl-demo:appearance";
      appearance: { appearance: string; theme: string; darkTheme: string };
    };

const START_TIMEOUT = 20_000;
const page = document.documentElement;
const pageAppearance = () => page.dataset.theme ?? "light";
const loaded = new Promise<void>((resolve) => {
  if (document.readyState === "complete") resolve();
  else addEventListener("load", () => resolve(), { once: true });
});

function mount(root: HTMLElement) {
  const find = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
  const start = find("start");
  const status = find("status");
  let frame: HTMLIFrameElement | undefined;
  let theme = "default";
  let timer = 0;

  const show = (state: "loading" | "ready" | "failed", text: string) => {
    root.dataset.state = state;
    status.textContent = text;
  };
  const post = (appearance: Record<string, string>) =>
    frame?.contentWindow?.postMessage(
      { type: "dayctl-demo:set-appearance", appearance },
      location.origin,
    );
  const load = () => {
    if (!frame) {
      frame = document.createElement("iframe");
      frame.title = "Interactive dayctl demo. Press Shift and Escape to leave it.";
      find("window").append(frame);
    }
    const query = new URLSearchParams({ appearance: pageAppearance(), theme, darkTheme: theme });
    start.hidden = true;
    find("bar").hidden = false;
    show("loading", "Loading the demo");
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      show("failed", "The demo did not start");
      start.textContent = "Try again";
      start.hidden = false;
    }, START_TIMEOUT);
    frame.src = `${root.dataset.src}?${query}`;
  };
  const receive = (message: Message) => {
    if (message.type === "dayctl-demo:ready") {
      clearTimeout(timer);
      start.hidden = true;
      show("ready", "The demo is ready");
    } else if (message.type === "dayctl-demo:leave") {
      find("reset").focus({ preventScroll: true });
    } else if (message.type === "dayctl-demo:scroll") {
      scrollBy({ left: message.left, top: message.top, behavior: "instant" });
    } else if (message.type === "dayctl-demo:appearance") {
      const { appearance, theme: light, darkTheme } = message.appearance;
      theme = appearance === "dark" ? darkTheme : light;
      announceTheme(THEME_SHOWN, theme);
    }
  };

  addEventListener("message", (event) => {
    if (frame && event.source === frame.contentWindow && event.origin === location.origin)
      receive(event.data as Message);
  });
  onTheme(THEME_CHOSEN, (chosen) => {
    theme = chosen;
    post({ theme, darkTheme: theme });
  });
  new MutationObserver(() => post({ appearance: pageAppearance() })).observe(page, {
    attributeFilter: ["data-theme"],
  });
  start.addEventListener("click", load);
  find("reset").addEventListener("click", () => {
    theme = "default";
    load();
  });
  enableFullWindow(root, find("full"));

  if (matchMedia("(pointer: coarse), (max-width: 48rem), (prefers-reduced-data: reduce)").matches) {
    start.hidden = false;
    return;
  }
  const seen = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      seen.disconnect();
      void loaded.then(load);
    },
    { rootMargin: "300px" },
  );
  seen.observe(root);
}

document.querySelectorAll<HTMLElement>("[data-product-demo]").forEach(mount);
