// Lists the texts that still have no Portuguese: every tx(t, "key", …) in the lessons
// and widgets whose key is missing from the i18n/pt files. `npm run check:pt`, or
// `npm run check:pt -- algorithms` for the paths that contain a word. Exits 1 when
// something is missing. The notes of the shader playground presets are checked too;
// other keys built at run time (tx(t, step.key, …)) are not seen.
//
// It also lists keys that stand for two different texts in the same bundle (a track's
// chapters plus every widget): there, one Portuguese text silently replaces the other.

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

// The playground builds its note keys as <id>_<preset>_note: find each preset list
// (presets/*.ts) and the <ShaderPlayground presets={LIST} id="…"> that shows it
const presetsWithNote = new Map();   // LIST → preset ids
for (const f of all.filter((f) => f.includes("/presets/"))) {
  for (const [, list, body] of readFileSync(f, "utf8").matchAll(/^export const (\w+)[^=]*=([\s\S]*?)(?=^export |$(?![\s\S]))/gm)) {
    const ids = [...body.matchAll(/\bid:\s*"([\w-]+)"/g)];
    presetsWithNote.set(list, ids.filter((m, i) => /^\s*note:/m.test(body.slice(m.index, ids[i + 1]?.index))).map((m) => m[1]));
  }
}
const noteKeys = (src) => [...src.matchAll(/<ShaderPlayground presets=\{\[?(\w+)\]?\}[^>]*?\bid="([\w-]+)"/g)]
  .flatMap(([, list, id]) => (presetsWithNote.get(list) ?? []).map((preset) => `${id}_${preset}_note`));

let missing = 0;
for (const f of all.filter((f) => !f.includes("/i18n/") && f.includes(only))) {
  const src = readFileSync(f, "utf8");
  const keys = new Set([...[...src.matchAll(/\btx\(\s*\w+,\s*"([\w-]+)"/g)].map((m) => m[1]), ...noteKeys(src)]);
  const gone = [...keys].filter((k) => !translated.has(k));
  if (gone.length === 0) continue;
  missing += gone.length;
  console.log(`${String(gone.length).padStart(4)}  ${f}  ${gone.slice(0, 4).join(", ")}${gone.length > 4 ? ", …" : ""}`);
}
console.log(missing ? `${missing} texts without PT` : "every text has PT");

// ── Keys used for two texts ──────────────────────────────────────────────────

const trackOf = (f) => f.match(/src\/lib\/tracks\/([^/]+)\//)?.[1] ?? "widgets";
const STRING = String.raw`"((?:[^"\\]|\\.)*)"`;
const texts = new Map();   // "en:<key>" or "pt:<key>" → [{ track, file, text }]
const note = (id, file, text) => {
  const list = texts.get(id) ?? [];
  list.push({ track: trackOf(file), file, text });
  texts.set(id, list);
};
for (const f of all) {
  const src = readFileSync(f, "utf8");
  if (f.includes("/i18n/pt/")) {
    if (f.endsWith("/_track.ts")) continue;   // chapter ids, not text keys
    for (const m of src.matchAll(new RegExp(String.raw`^\s*"?([\w-]+)"?:\s*${STRING}`, "gm"))) note(`pt:${m[1]}`, f, m[2]);
  } else if (!f.includes("/i18n/")) {
    for (const m of src.matchAll(new RegExp(String.raw`\btx\(\s*\w+,\s*"([\w-]+)",\s*${STRING}`, "g"))) note(`en:${m[1]}`, f, m[2]);
  }
}
const clashes = new Map();
for (const [id, uses] of texts) {
  for (const a of uses) {
    const b = uses.find((u) => u.text !== a.text && (u.track === a.track || u.track === "widgets" || a.track === "widgets"));
    if (b) { clashes.set(id.slice(3), [a.file, b.file]); break; }
  }
}
for (const [key, [a, b]] of clashes) console.log(`  two texts for ${key}: ${a}, ${b}`);
if (clashes.size) console.log(`${clashes.size} keys stand for two texts`);

process.exit(missing || clashes.size ? 1 : 0);
