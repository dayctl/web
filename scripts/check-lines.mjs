import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const LIMIT = 200;
const long = [];
for (const root of ["src", "scripts"]) {
  for (const entry of await readdir(root, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || /\.(json|webp)$/.test(entry.name)) continue;
    const file = path.join(entry.parentPath, entry.name);
    const lines = (await readFile(file, "utf8")).split("\n").length - 1;
    if (lines > LIMIT) long.push(`${file}: ${lines}`);
  }
}
if (long.length) {
  console.error(`Files over ${LIMIT} lines:\n${long.join("\n")}`);
  process.exit(1);
}
