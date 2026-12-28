function mount(root: HTMLElement) {
  const find = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const alert = find("[data-alert]");
  const again = find("[data-again]");
  const panel = find("[data-menu-panel]");
  const menu = find("[data-menu]");
  const when = find("[data-when]");
  const original = when.textContent;

  root.addEventListener("click", (event) => {
    const button = (event.target as HTMLElement).closest("button");
    if (!button) return;
    if (button === menu) {
      panel.hidden = !panel.hidden;
      menu.setAttribute("aria-expanded", String(!panel.hidden));
    } else if (button.dataset.snooze !== undefined) {
      when.textContent = "Snoozed for 5 minutes";
    } else {
      const dismissed = button.dataset.dismiss !== undefined;
      alert.hidden = dismissed;
      again.hidden = !dismissed;
      when.textContent = original;
      (dismissed ? again : find("[data-snooze]")).focus();
    }
  });
}

document.querySelectorAll<HTMLElement>("[data-reminder]").forEach(mount);

export {};
