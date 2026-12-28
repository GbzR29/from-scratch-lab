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

/** A listing whose helpers are shortened to a comment, with them written out as in `sources`. */
export const withHelpers = (code: string, ...sources: string[]) =>
  code.replace(/^(\w+ (\w+)\([^\n]*\)) \{ \/\* \.\.\. \*\/ \}$/gm, (short, head: string) => {
    const source = sources.find((s) => s.includes(`${head} {\n`));
    if (!source) throw new Error(`no full version of ${short}`);
    const at = source.indexOf(`${head} {\n`);
    return `${source.slice(at, source.indexOf("\n}\n", at) + 2)}\n`;
  }).replace(/\n{3,}/g, "\n\n");

/** The code of the first CodeBlock with this filename, exactly as readers see it. */
export function codeBlock(file: string, filename: string): string {
  const s = read(file);
  const at = s.indexOf(`filename="${filename}"`);
  if (at < 0) throw new Error(`${file} has no code block ${filename}`);
  const start = s.indexOf("{`", at) + 2;
  return s.slice(start, s.indexOf("`}", start)).replace(/\\([\\`$])/g, "$1");
}
