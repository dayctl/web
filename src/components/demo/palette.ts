import { formatKey } from "../../lib/keys";
import { format, timeLabel } from "./dates";
import { element, find } from "./dom";
import type { State } from "./types";

export interface Command {
  label: string;
  keys?: string;
  run: () => void;
}

export function createPalette(root: HTMLElement, commands: () => Command[]) {
  const dialog = find<HTMLDialogElement>(root, "[data-palette]");
  const input = find<HTMLInputElement>(dialog, "input");
  const list = find(dialog, "[role=listbox]");
  const empty = find(dialog, "[data-empty]");
  let matches: Command[] = [];
  let active = 0;

  const highlight = (index: number) => {
    active = matches.length ? (index + matches.length) % matches.length : 0;
    [...list.children].forEach((option, i) => {
      option.setAttribute("aria-selected", String(i === active));
      if (i === active) option.scrollIntoView({ block: "nearest" });
    });
    input.setAttribute("aria-activedescendant", matches.length ? `demo-option-${active}` : "");
  };
  const choose = (command: Command | undefined) => {
    if (!command) return;
    dialog.close();
    command.run();
  };
  const filter = () => {
    const words = input.value.toLowerCase().split(/\s+/);
    matches = commands().filter((command) =>
      words.every((word) => command.label.toLowerCase().includes(word)),
    );
    list.replaceChildren(
      ...matches.map((command, index) => {
        const option = element("li", { role: "option", id: `demo-option-${index}` }, command.label);
        if (command.keys) option.append(element("kbd", {}, formatKey(command.keys)));
        option.addEventListener("click", () => choose(command));
        return option;
      }),
    );
    empty.hidden = matches.length > 0;
    highlight(0);
  };

  input.addEventListener("input", filter);
  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") highlight(active + 1);
    else if (event.key === "ArrowUp") highlight(active - 1);
    else if (event.key === "Enter") choose(matches[active]);
    else if (event.key === "k" && (event.metaKey || event.ctrlKey)) dialog.close();
    else return;
    event.preventDefault();
  });
  dialog.addEventListener("click", (event) => event.target === dialog && dialog.close());

  return () => {
    input.value = "";
    dialog.showModal();
    filter();
  };
}

export function eventCommands(state: State, open: (id: string) => void): Command[] {
  return state.events.map((event) => ({
    label: `${event.title}, ${format(event.date, { day: "numeric", month: "short" })} ${timeLabel(event.start)}`,
    run: () => open(event.id),
  }));
}
