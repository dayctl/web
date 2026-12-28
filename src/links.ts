const repository = "https://github.com/dayctl/dayctl";

export function sitePath(path: string) {
  return `${import.meta.env.BASE_URL.replace(/\/$/, "")}${path}`;
}

export const links = {
  repository,
  releases: `${repository}/releases`,
  latest: `${repository}/releases/latest`,
  license: `${repository}/blob/main/LICENSE`,
  tap: "https://github.com/dayctl/homebrew-tap",
} as const;

export const pages = [
  { href: sitePath("/#product"), label: "Product" },
  { href: sitePath("/shortcuts"), label: "Shortcuts" },
  { href: sitePath("/changelog"), label: "Changelog" },
] as const;
