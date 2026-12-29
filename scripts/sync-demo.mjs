import { execFileSync } from "node:child_process";
import { cp, readFile, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const app = path.resolve(root, process.env.DAYCTL_APP ?? "../dayctl");
const target = path.join(root, "public/demo");
const version = async (file) => JSON.parse(await readFile(file, "utf8")).version;

const released = await version(path.join(root, "src/data/release.json"));
const current = await version(path.join(app, "package.json"));
if (current !== released)
  throw new Error(`${app} is version ${current}, but the website shows ${released}.`);

execFileSync("pnpm", ["build:demo"], { cwd: app, stdio: "inherit" });
await rm(target, { recursive: true, force: true });
await cp(path.join(app, "node_modules/.cache/dayctl-browser-demo"), target, { recursive: true });

console.log(`Copied the demo of dayctl ${current}.`);
