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
