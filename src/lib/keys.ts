export interface KeyPart {
  key: boolean;
  text: string;
}

const SYMBOLS: Record<string, string> = {
  Mod: "⌘",
  Alt: "⌥",
  Shift: "⇧",
  Enter: "↵",
  Escape: "Esc",
  "Page Up": "PgUp",
  "Page Down": "PgDn",
};

export function formatKey(sequence: string): string {
  const parts = sequence.split(/\+(?=.)/);
  if (parts.length === 1) return SYMBOLS[sequence] ?? sequence;
  return parts.map((part) => SYMBOLS[part] ?? part.toUpperCase()).join(" ");
}

export function keyParts(markdown: string): KeyPart[] {
  return markdown
    .split("`")
    .map((text, index) => ({ key: index % 2 === 1, text }))
    .filter((part) => part.text)
    .map((part) => (part.key ? { key: true, text: formatKey(part.text) } : part));
}
