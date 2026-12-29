import { copyFile, mkdir, readdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const app = path.resolve(root, process.env.DAYCTL_APP ?? "../dayctl");
const source = path.join(app, "assets/screenshots");
const target = path.join(root, "src/assets/screenshots");
const unused = new Set([
  "calendar-sharing.webp",
  "demo-preview.webp",
  "event-edit.webp",
  "reminder.webp",
]);

const names = (await readdir(source)).filter((name) => name.endsWith(".webp") && !unused.has(name));
if (!names.length) throw new Error(`No screenshots found in ${source}.`);
await rm(target, { recursive: true, force: true });
await mkdir(target, { recursive: true });
await mkdir(path.join(root, "public/media"), { recursive: true });
await Promise.all(names.map((name) => copyFile(path.join(source, name), path.join(target, name))));
await copyFile(
  path.join(app, "demo-output/dayctl-demo.mp4"),
  path.join(root, "public/media/dayctl-demo.mp4"),
);
await copyFile(
  path.join(app, "demo-output/dayctl-demo-poster.webp"),
  path.join(root, "src/assets/demo-poster.webp"),
);

console.log(`Copied ${names.length} screenshots and the demo recording.`);
