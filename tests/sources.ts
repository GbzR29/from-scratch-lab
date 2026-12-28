// ── Reading the lessons as text ───────────────────────────────────────────────

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const read = (file: string) => readFileSync(file, "utf8").replaceAll("\r\n", "\n");

export const files = (dir: string) =>
  readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && /\.tsx?$/.test(e.name))
    .map((e) => join(e.parentPath, e.name).replaceAll("\\", "/"));

/** Lesson chapters: src/lib/tracks/<track>/chapters/**. */
export const chapterFiles = () => files("src/lib/tracks").filter((f) => f.includes("/chapters/"));

/** The code of the first CodeBlock with this filename, exactly as readers see it. */
export function codeBlock(file: string, filename: string): string {
  const s = read(file);
  const at = s.indexOf(`filename="${filename}"`);
  if (at < 0) throw new Error(`${file} has no code block ${filename}`);
  const start = s.indexOf("{`", at) + 2;
  return s.slice(start, s.indexOf("`}", start)).replace(/\\([\\`$])/g, "$1");
}
