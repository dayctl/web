import { transition } from "../../lib/transition";

const radios = document.querySelectorAll<HTMLInputElement>('input[name="theme"]');
const root = document.documentElement;

const check = () => radios.forEach((radio) => (radio.checked = radio.value === root.dataset.theme));

radios.forEach((radio) =>
  radio.addEventListener("change", () => {
    transition(() => (root.dataset.theme = radio.value));
    try {
      localStorage.setItem("dayctl-theme", radio.value);
    } catch {
      return;
    }
  }),
);

check();
