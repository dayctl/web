import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const dist = path.resolve("dist");
const base = (process.env.SITE_BASE ?? "/web").replace(/\/$/, "");
const origin = process.env.SITE_ORIGIN ?? "https://dayctl.github.io";
const problems = [];

const files = (await readdir(dist, { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile())
  .map((entry) => path.relative(dist, path.join(entry.parentPath, entry.name)));
const isPage = (file) => file.endsWith(".html") && !/^(google|demo\/)/.test(file);
const pages = new Map();
for (const file of files.filter(isPage)) {
  const html = await readFile(path.join(dist, file), "utf8");
  const url = `${base}/${file === "404.html" ? file : file.replace(/index\.html$/, "")}`;
  pages.set(url, { html, ids: new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])) });
}
const assets = new Set(files.map((file) => `${base}/${file}`));

function checkTarget(from, target) {
  const { origin: host, pathname, hash } = new URL(target, `${origin}${from}`);
  if (host !== origin) return;
  if (!pages.has(pathname)) {
    if (!assets.has(pathname)) problems.push(`${from}: missing ${pathname}`);
  } else if (hash && !pages.get(pathname).ids.has(hash.slice(1))) {
    problems.push(`${from}: missing anchor ${pathname}${hash}`);
  }
}

const seen = { title: new Map(), description: new Map() };
for (const [url, { html }] of pages) {
  for (const [, target] of html.matchAll(/\s(?:href|src|poster)="([^"]*)"/g))
    checkTarget(url, target);
  for (const [, set] of html.matchAll(/\ssrcset="([^"]+)"/g))
    set.split(", ").forEach((item) => checkTarget(url, item.split(" ")[0]));

  const read = (pattern) => html.match(pattern)?.[1];
  const values = {
    title: read(/<title>([^<]+)<\/title>/),
    description: read(/<meta name="description" content="([^"]+)"/),
  };
  for (const [kind, value] of Object.entries(values)) {
    if (!value) problems.push(`${url}: no ${kind}`);
    else if (seen[kind].has(value))
      problems.push(`${url}: same ${kind} as ${seen[kind].get(value)}`);
    else seen[kind].set(value, url);
  }
  if ((html.match(/<h1[\s>]/g) ?? []).length !== 1) problems.push(`${url}: needs one h1`);
  const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((match) => Number(match[1]));
  if (levels.some((level, index) => level > (levels[index - 1] ?? 0) + 1))
    problems.push(`${url}: skipped heading level`);
  if (/<img(?![^>]*\salt=)/.test(html)) problems.push(`${url}: image without alt`);
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs))
    JSON.parse(json);

  if (html.includes('content="noindex"')) continue;
  const canonical = read(/<link rel="canonical" href="([^"]+)"/);
  if (canonical !== `${origin}${url}`) problems.push(`${url}: canonical is ${canonical}`);
  if (!read(/property="og:image" content="([^"]+)"/)?.startsWith(`${origin}${base}/`))
    problems.push(`${url}: wrong social image`);
  else checkTarget(url, read(/property="og:image" content="([^"]+)"/));
}

const sitemap = await readFile(path.join(dist, "sitemap.xml"), "utf8");
const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]).sort();
const expected = [...pages]
  .filter(([, { html }]) => !html.includes('content="noindex"'))
  .map(([url]) => `${origin}${url}`)
  .sort();
if (listed.join() !== expected.join()) problems.push("Sitemap does not list every indexable page");

if (problems.length) {
  console.error([...new Set(problems)].join("\n"));
  process.exit(1);
}
console.log(`Checked ${pages.size} pages for ${origin}${base}/.`);
