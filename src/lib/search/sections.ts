// src/lib/search/sections.ts
// The sections (h2/h3) of every lesson, so the site search finds what a title does
// not say ("depth test", "baralho"). Read from the lessons' source while the index
// is built: loading the lessons themselves would need a browser. Server only.

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { slug } from "@/components/lesson/headingId";

/** A section: its #fragment, and its title in English and Portuguese. */
export type Section = [id: string, en: string, pt: string];

const STRING = String.raw`("(?:[^"\\]|\\.)*")`;
const HEADING = new RegExp(String.raw`<H[23]>\{tx\(\s*t,\s*"([\w-]+)",\s*${STRING}\s*\)\}`, "g");
const PT_TEXT = new RegExp(String.raw`^\s*"?([\w-]+)"?:\s*${STRING}`, "gm");
const LESSON = /\{\s*id:\s*"([\w-]+)".*import\("\.\/(chapters\/[^"]+)"\)\.then\(\(m\) => m\.(\w+)\)/g;

/** A heading this many lessons of the site share ("Common mistakes") says nothing about one of them. */
const TOO_COMMON = 4;

const read = (file: string) => readFileSync(file, "utf8");

/** Sections by "<track id>/<chapter id>". */
export function lessonSections(trackIds: string[]): Map<string, Section[]> {
  const all = new Map<string, Section[]>();
  for (const id of trackIds) {
    const dir = join(process.cwd(), "src/lib/tracks", id), ptDir = join(dir, "i18n/pt");
    const pt = new Map<string, string>();
    for (const file of readdirSync(ptDir)) {
      for (const [, key, text] of read(join(ptDir, file)).matchAll(PT_TEXT)) pt.set(key, JSON.parse(text));
    }
    for (const [, chapter, module, component] of read(join(dir, "index.tsx")).matchAll(LESSON)) {
      const source = read(join(dir, `${module}.tsx`)).split(/^(?=export function )/m)
        .find((part) => part.startsWith(`export function ${component}(`)) ?? "";
      all.set(`${id}/${chapter}`, [...source.matchAll(HEADING)].map(([, key, text]) => {
        const en: string = JSON.parse(text);
        return [slug(en), en, pt.get(key) ?? en];
      }));
    }
  }

  const uses = new Map<string, number>();
  for (const list of all.values()) for (const [id] of list) uses.set(id, (uses.get(id) ?? 0) + 1);
  for (const [key, list] of all) all.set(key, list.filter(([id]) => uses.get(id)! < TOO_COMMON));
  return all;
}
