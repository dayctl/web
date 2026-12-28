const root = document.documentElement;

addEventListener("pointerdown", () => (root.dataset.pointer = ""), true);
addEventListener(
  "keydown",
  (event) => {
    if (event.key === "Tab") delete root.dataset.pointer;
  },
  true,
);
