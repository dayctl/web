import { createController } from "./controller";
import { enableFullscreen } from "./fullscreen";
import { createKeyReader } from "./keys";
import { enablePointer } from "./pointer";
import { enableThemes } from "./themes";
import type { CalendarName } from "./types";

function mount(root: HTMLElement) {
  const controller = createController(root);
  const read = createKeyReader();
  const dragged = enablePointer(root, controller);

  root.addEventListener("keydown", (event) => {
    const target = event.target as HTMLElement;
    if (target.closest("input:not([name=view]), select, textarea, .demo-dialog, [popover]")) return;
    if (target.closest("button:not([data-event]), a") && ["Enter", " "].includes(event.key)) return;
    const action = read(event, controller.keymap());
    if (!action) return;
    const state = controller.state();
    if (action === "close" && !state.selected && !state.visual) return;
    if (action === "copy" && !state.selected) return;
    event.preventDefault();
    if (action !== "pending") controller.run(action);
  });

  root.addEventListener("click", (event) => {
    const target = event.target as HTMLElement;
    const state = controller.state();
    const data = target.closest<HTMLElement>("button")?.dataset ?? {};
    if (dragged()) return;
    if (data.keymapToggle !== undefined) {
      controller.setKeymap(controller.keymap() === "vim" ? "standard" : "vim");
    } else if (data.event) controller.select(data.event);
    else if (data.day || data.more) {
      Object.assign(state, { cursor: data.day ?? data.more, selected: null, details: false });
      if (data.more || matchMedia("(max-width: 40rem)").matches) state.view = "day";
      controller.draw();
    } else if (controller.isAction(data.action)) controller.run(data.action);
    else if (data.confirm !== undefined) controller.remove(state.selected!);
    else if (data.keep !== undefined) {
      state.confirming = false;
      controller.draw();
    }
  });

  root.addEventListener("change", (event) => {
    const { name, value } = event.target as HTMLInputElement;
    if (name === "view" && controller.isAction(value)) controller.run(value);
  });

  root.querySelectorAll<HTMLInputElement>("[name=visible]").forEach((input) =>
    input.addEventListener("change", () => {
      const state = controller.state();
      const name = input.value as CalendarName;
      state.hidden = state.hidden.filter((item) => item !== name);
      if (!input.checked) state.hidden.push(name);
      state.selected = null;
      controller.draw();
    }),
  );

  enableThemes(root);
  enableFullscreen(root);
  controller.draw();
}

document.querySelectorAll<HTMLElement>("[data-demo]").forEach(mount);
