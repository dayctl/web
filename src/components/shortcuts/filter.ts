function mount(root: HTMLElement) {
  const input = root.querySelector<HTMLInputElement>("[data-search]")!;
  const buttons = [...root.querySelectorAll<HTMLButtonElement>("[data-category]")];
  let category = buttons[0]!.dataset.category!;
  const clear = root.querySelector<HTMLButtonElement>("[data-clear]")!;

  const filter = () => {
    const mode = root.querySelector<HTMLInputElement>("[name=keymap]:checked")!.value;
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    let total = 0;
    root.dataset.mode = mode;
    clear.hidden = !input.value;
    root.querySelectorAll<HTMLElement>("[data-section]").forEach((section) => {
      let shown = 0;
      section.querySelectorAll<HTMLElement>("[data-row]").forEach((row) => {
        const text = row.dataset[mode] ?? "";
        row.hidden = !text || !words.every((word) => text.includes(word));
        if (!row.hidden) shown += 1;
      });
      section.hidden = words.length ? !shown : section.dataset.section !== category;
      if (!section.hidden) total += shown;
    });
    buttons.forEach((button) =>
      button.setAttribute(
        "aria-pressed",
        String(!words.length && button.dataset.category === category),
      ),
    );
    root.querySelector<HTMLElement>("[data-none]")!.hidden = total > 0;
    root.querySelector("[data-count]")!.textContent = `${total} entries shown`;
  };

  input.addEventListener("input", filter);
  clear.addEventListener("click", () => {
    input.value = "";
    filter();
    input.focus();
  });
  root.addEventListener("change", filter);
  buttons.forEach((button) =>
    button.addEventListener("click", () => {
      category = button.dataset.category!;
      input.value = "";
      filter();
    }),
  );
  filter();
}

document.querySelectorAll<HTMLElement>("[data-reference]").forEach(mount);

export {};
