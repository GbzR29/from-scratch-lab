// ── The site search (src/lib/search) ─────────────────────────────────────────
// Node cannot load the whole index (it joins the lessons, .tsx), so these run the
// matcher on the experiences and on the sections read from the lessons.

import assert from "node:assert/strict";
import { test } from "node:test";
import { EXPERIENCES, EXPLORE_TEXT } from "@/lib/explore/experiences";
import { search } from "@/lib/search/match";
import { lessonSections } from "@/lib/search/sections";
import type { SearchDoc } from "@/lib/search/types";
import { TRACK_CATALOG } from "@/lib/tracks/catalog";
import { read } from "./sources";

const sections = lessonSections(TRACK_CATALOG.map((t) => t.id));
const experiences: SearchDoc[] = Object.entries(EXPERIENCES).map(([id, { text, glyph, lesson }]) => ({
  k: "explore", p: lesson.track, g: glyph, id, t: [text.en.name, text.pt.name],
  s: [EXPLORE_TEXT.en.name, EXPLORE_TEXT.pt.name], d: [text.en.cardText, text.pt.cardText],
}));

test("search: experiences are found by name and by what they are", () => {
  assert.equal(search(experiences, "baralho", "pt")[0].doc.id, "deck");
  assert.equal(search(experiences, "aleatorio", "pt")[0].doc.id, "random");
  assert.equal(search(experiences, "experiências", "pt").length, experiences.length);
  assert.equal(search(experiences, "experiences", "en").length, experiences.length);
});

test("search: the sections of every lesson are read from its source", () => {
  const lessons = TRACK_CATALOG.reduce((n, { id }) => n + (read(`src/lib/tracks/${id}/index.tsx`).match(/\bload: /g)?.length ?? 0), 0);
  assert.equal(sections.size, lessons);
  const empty = [...sections].filter(([, list]) => list.length === 0).map(([key]) => key);
  assert.deepEqual(empty, []);
});

test("search: a lesson found by a section leads to it, and one found by its title does not", () => {
  const lesson: SearchDoc = { k: "lesson", p: "Math", g: "math", id: "permutations", n: 1, t: ["Factorial and permutations", "Fatorial e permutações"], h: sections.get("math/permutations") };
  const [hit] = search([lesson], "uma carta a mais", "pt");
  assert.equal(lesson.h![hit.section!][0], "what-one-more-card-does");
  assert.equal(search([lesson], "fatorial", "pt")[0].section, undefined);
});
