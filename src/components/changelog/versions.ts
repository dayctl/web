const links = [...document.querySelectorAll<HTMLAnchorElement>(".versions a")];
const articles = [...document.querySelectorAll<HTMLElement>(".changelog article")];
const details = document.querySelector<HTMLDetailsElement>(".versions details");
const current = document.querySelector(".versions [data-current]");
const narrow = matchMedia("(max-width: 45rem)");

const fold = () => details && (details.open = !narrow.matches);
narrow.addEventListener("change", fold);
fold();
links.forEach((link) => link.addEventListener("click", () => narrow.matches && fold()));

function track() {
  const end = innerHeight + scrollY >= document.body.scrollHeight - 4;
  const passed = articles.filter((item) => item.getBoundingClientRect().top < 160);
  const active = (end ? articles.at(-1) : (passed.at(-1) ?? articles[0]))?.id;
  links.forEach((link) => {
    const on = link.hash === `#${active}`;
    if (on) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
    if (on && current && current.textContent !== link.dataset.version) {
      current.textContent = link.dataset.version!;
      const list = link.closest<HTMLElement>(".versions")!;
      if (!narrow.matches) list.scrollTop = link.offsetTop - list.clientHeight / 2;
    }
  });
}

addEventListener("scroll", () => requestAnimationFrame(track), { passive: true });
track();

document.querySelectorAll<HTMLButtonElement>("[data-permalink]").forEach((button) => {
  const status = document.querySelector("[data-permalink-status]");
  button.addEventListener("click", async () => {
    const url = new URL(button.dataset.permalink!, location.href).href;
    history.replaceState(null, "", url);
    let message = "Link copied";
    try {
      await navigator.clipboard.writeText(url);
      button.classList.add("copied");
    } catch {
      message = "Link is in the address bar";
    }
    if (status) status.textContent = message;
    window.setTimeout(() => button.classList.remove("copied"), 2000);
  });
});

export {};
