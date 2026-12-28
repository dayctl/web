const repository = "https://github.com/dayctl/dayctl";

export const links = {
  repository,
  releases: `${repository}/releases`,
  latest: `${repository}/releases/latest`,
  license: `${repository}/blob/main/LICENSE`,
  tap: "https://github.com/dayctl/homebrew-tap",
} as const;

export const pages = [
  { href: "/#product", label: "Product" },
  { href: "/shortcuts", label: "Shortcuts" },
  { href: "/changelog", label: "Changelog" },
] as const;
