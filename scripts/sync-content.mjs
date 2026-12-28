import { execFileSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseShortcuts } from "./parse-shortcuts.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const app = path.resolve(root, process.env.DAYCTL_APP ?? "../dayctl");
const repository = "dayctl/dayctl";
const DEFAULT_MACOS = "10.13";

const atTag = (tag, file) =>
  execFileSync("git", ["-C", app, "show", `${tag}:${file}`], { encoding: "utf8" });

async function publishedReleases() {
  const url = `https://api.github.com/repos/${repository}/releases?per_page=100`;
  const response = await fetch(url, { headers: { "User-Agent": "content-sync" } });
  if (!response.ok) throw new Error(`GitHub releases request failed: ${response.status}`);
  return (await response.json()).filter((release) => !release.draft && !release.prerelease);
}

function download(release, suffix) {
  const name = `dayctl_${release.tag_name.slice(1)}_${suffix}.dmg`;
  const asset = release.assets.find((item) => item.name === name);
  if (!asset) throw new Error(`Release ${release.tag_name} has no asset ${name}.`);
  return { name, url: asset.browser_download_url, size: asset.size };
}

const write = (name, data) =>
  writeFile(path.join(root, "src/data", name), `${JSON.stringify(data, null, 2)}\n`);

const releases = await publishedReleases();
const latest = releases[0];
if (!latest) throw new Error("No published release found.");

const parser = await import(pathToFileURL(path.join(app, "scripts/release/changelog.mjs")));
const changelog = parser.parseChangelog(await readFile(path.join(app, "CHANGELOG.md"), "utf8"));
const config = JSON.parse(atTag(latest.tag_name, "src-tauri/tauri.macos.conf.json"));

await write("release.json", {
  version: latest.tag_name.slice(1),
  date: latest.published_at.slice(0, 10),
  url: latest.html_url,
  minimumMacOS: config.bundle.macOS.minimumSystemVersion ?? DEFAULT_MACOS,
  downloads: { arm64: download(latest, "aarch64"), x64: download(latest, "x64") },
  unreleased: changelog.unreleased,
});

await write(
  "changelog.json",
  changelog.releases.map(({ version, entries }) => {
    const published = releases.find((release) => release.tag_name === `v${version}`);
    return {
      version,
      date: published?.published_at.slice(0, 10) ?? null,
      url: published?.html_url ?? null,
      entries,
    };
  }),
);

await write("shortcuts.json", {
  version: latest.tag_name.slice(1),
  ...parseShortcuts(atTag(latest.tag_name, "docs/keyboard-shortcuts.md")),
});

const TOKENS = [
  "background",
  "surface",
  "surface-muted",
  "surface-hover",
  "text",
  "text-secondary",
  "border",
  "accent",
  "accent-foreground",
  "event-green",
  "event-green-text",
  "event-blue",
  "event-blue-text",
  "event-purple",
  "event-purple-text",
  "time-grid-now",
];
const pick = (palette) => Object.fromEntries(TOKENS.map((token) => [token, palette[token]]));
const { themes } = JSON.parse(atTag(latest.tag_name, "config/themes.json"));
await write(
  "themes.json",
  themes.map(({ id, label, names, light, dark }) => ({
    id,
    label,
    names,
    light: pick(light),
    dark: pick(dark),
  })),
);

console.log(`Synced content for ${latest.tag_name}.`);
