const line = document.querySelector<HTMLElement>("[data-now]");

function tick() {
  if (!line) return;
  const now = new Date();
  const share = (now.getHours() * 60 + now.getMinutes()) / 1440;
  line.style.setProperty("--now", `${10 + share * 55}%`);
  line.firstElementChild!.textContent = now.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
  window.setTimeout(tick, 60_000 - now.getSeconds() * 1000);
}

tick();

export {};
