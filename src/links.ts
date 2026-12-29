const repository = "https://github.com/dayctl/dayctl";
const blob = `${repository}/blob/main`;

export function sitePath(path: string) {
  return `${import.meta.env.BASE_URL.replace(/\/$/, "")}${path}`;
}

export function siteUrl(path: string) {
  return new URL(sitePath(path), import.meta.env.SITE).href;
}

export const links = {
  repository,
  releases: `${repository}/releases`,
  latest: `${repository}/releases/latest`,
  license: `${blob}/LICENSE`,
  security: `${blob}/SECURITY.md`,
  contributing: `${blob}/CONTRIBUTING.md`,
  board: "https://github.com/orgs/dayctl/projects/1",
  tap: "https://github.com/dayctl/homebrew-tap",
  issues: `${repository}/issues`,
  privacyEmail: "nmrtn@hotmail.com",
  googleDataPolicy: "https://developers.google.com/terms/api-services-user-data-policy",
  googlePermissions: "https://myaccount.google.com/permissions",
  githubPrivacy:
    "https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement",
} as const;

export const guide = (name: string) => `${blob}/docs/${name}.md`;

export const navigation = [
  { href: sitePath("/calendar/"), label: "Calendar" },
  { href: sitePath("/tasks/"), label: "Tasks" },
  { href: sitePath("/shortcuts/"), label: "Shortcuts" },
  { href: links.repository, label: "GitHub" },
] as const;

export const footerGroups = [
  {
    title: "Product",
    items: [
      { href: sitePath("/calendar/"), label: "Calendar" },
      { href: sitePath("/tasks/"), label: "Tasks & to-do lists" },
      { href: sitePath("/tasks/#time-blocking"), label: "Time blocking" },
      { href: sitePath("/customization/"), label: "Customization" },
    ],
  },
  {
    title: "Resources",
    items: [
      { href: sitePath("/keyboard/"), label: "Vim navigation" },
      { href: sitePath("/shortcuts/"), label: "Keyboard shortcuts" },
      { href: sitePath("/docs/"), label: "Documentation" },
      { href: sitePath("/changelog/"), label: "Changelog" },
    ],
  },
  {
    title: "Community",
    items: [
      { href: links.repository, label: "GitHub" },
      { href: links.issues, label: "Issues" },
      { href: links.board, label: "Project board" },
      { href: links.contributing, label: "Contributing" },
    ],
  },
  {
    title: "Information",
    items: [
      { href: sitePath("/download/"), label: "Download" },
      { href: sitePath("/privacy/"), label: "Privacy policy" },
      { href: links.security, label: "Security" },
      { href: links.license, label: "MIT License" },
    ],
  },
] as const;
