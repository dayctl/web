export function copyFeedback(button: HTMLButtonElement, status: Element | null) {
  let timer = 0;
  button.addEventListener("click", async () => {
    let copied = true;
    try {
      await navigator.clipboard.writeText(button.dataset.copy ?? "");
    } catch {
      copied = false;
    }
    button.classList.toggle("copied", copied);
    if (status) status.textContent = copied ? "Copied" : "Copy failed. Select the text instead.";
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      button.classList.remove("copied");
      if (status) status.textContent = "";
    }, 2500);
  });
}

document
  .querySelectorAll<HTMLButtonElement>("[data-copy]")
  .forEach((button) => copyFeedback(button, button.parentElement!.querySelector("[role=status]")));
