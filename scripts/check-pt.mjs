// Lists the texts that still have no Portuguese: every tx(t, "key", …) in the lessons
// and widgets whose key is missing from the i18n/pt files. `npm run check:pt`, or
// `npm run check:pt -- algorithms` for the paths that contain a word. Exits 1 when
// something is missing. Keys built at run time (tx(t, step.key, …)) are not seen.

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const only = process.argv[2] ?? "";

const files = (dir) =>
  readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && /\.tsx?$/.test(e.name))
    .map((e) => join(e.parentPath, e.name).replaceAll("\\", "/"));

const all = files("src");
const translated = new Set();
for (const f of all.filter((f) => f.includes("/i18n/"))) {
  if (!f.includes("/i18n/pt/") && !f.includes("src/lib/i18n/")) continue;
  for (const m of readFileSync(f, "utf8").matchAll(/^\s*["']?([\w-]+)["']?\s*:/gm)) translated.add(m[1]);
}

let missing = 0;
for (const f of all.filter((f) => !f.includes("/i18n/") && f.includes(only))) {
  const keys = new Set([...readFileSync(f, "utf8").matchAll(/\btx\(\s*\w+,\s*"([\w-]+)"/g)].map((m) => m[1]));
  const gone = [...keys].filter((k) => !translated.has(k));
  if (gone.length === 0) continue;
  missing += gone.length;
  console.log(`${String(gone.length).padStart(4)}  ${f}  ${gone.slice(0, 4).join(", ")}${gone.length > 4 ? ", …" : ""}`);
}
console.log(missing ? `${missing} texts without PT` : "every text has PT");
process.exit(missing ? 1 : 0);
