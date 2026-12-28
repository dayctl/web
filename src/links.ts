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
  issues: `${repository}/issues`,
  privacyEmail: "nmrtn@hotmail.com",
  googleDataPolicy: "https://developers.google.com/terms/api-services-user-data-policy",
  googlePermissions: "https://myaccount.google.com/permissions",
  githubPrivacy:
    "https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement",
} as const;

export const pages = [
  { href: sitePath("/#product"), label: "Product" },
  { href: sitePath("/shortcuts"), label: "Shortcuts" },
  { href: sitePath("/changelog"), label: "Changelog" },
] as const;
