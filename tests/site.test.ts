// ── Links, section addresses and translations ─────────────────────────────────

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { headingId, readingIndex, slug } from "@/components/lesson/headingId";
import { TRACK_CATALOG } from "@/lib/tracks/catalog";
import { tx } from "@/lib/tracks/tx";
import { chapterFiles, files, read } from "./sources";

const HEADING = /<H([23])>\{tx\(\s*t,\s*"[\w-]+",\s*("(?:[^"\\]|\\.)*")\s*\)\}<\/H\1>/g;

test("a section has the same address in every language", () => {
  const pt = tx({ x_frictionTitle: "Atrito" }, "x_frictionTitle", "Friction");
  assert.equal(headingId(pt), "friction");
  // a label with the same Portuguese must not take the heading's place
  tx({ x_label: "Atrito" }, "x_label", "Friction force");
  assert.equal(headingId(pt), "friction");
});

test("the section being read is the one a jump just landed on, in any window", () => {
  const tops = [-900, -337, 81, 700];              // the jump rests 81 px down, under the bar
  for (const height of [230, 500, 1000]) assert.equal(readingIndex(tops, height, 81), 2, `window ${height} px tall`);
  assert.equal(readingIndex([400, 900], 800, 81), -1, "before the first heading");
});

test("no lesson has two sections with the same address", () => {
  for (const file of chapterFiles()) {
    for (const lesson of read(file).split(/(?=^export function \w+Content)/m)) {
      const ids = [...lesson.matchAll(HEADING)].map((m) => slug(JSON.parse(m[2])));
      const twice = ids.filter((id, i) => ids.indexOf(id) !== i);
      assert.deepEqual(twice, [], file);
      assert.equal(ids.length, lesson.match(/<H[23]>/g)?.length ?? 0, `${file}: a heading is not a plain tx() text`);
    }
  }
});

test("links to other lessons point to lessons that exist", () => {
  const lessons = new Set(TRACK_CATALOG.flatMap(({ id, path }) =>
    [...read(`src/lib/tracks/${id}/index.tsx`).matchAll(/\{\s*id:\s*"([\w-]+)"/g)].map((m) => `${path}/${m[1]}`)));
  let seen = 0;
  for (const file of files("src").filter((f) => !f.includes("/i18n/"))) {
    for (const [, track, id] of read(file).matchAll(/\btrack:\s*"([^"]+)",\s*id:\s*"([\w-]+)"/g)) {
      seen++;
      assert.ok(lessons.has(`${track}/${id}`), `${file} links to ${track}/${id}`);
    }
  }
  assert.ok(seen > 100, `only ${seen} links found: did their format change?`);
});

// Translated section by section; shrink this list as the sections are done, and never grow it
const NOT_YET = /\/(algorithms\/chapters|figures\/algo)\//;

test("every text has Portuguese, except what is still being translated", () => {
  const { stdout } = spawnSync(process.execPath, ["scripts/check-pt.mjs"], { encoding: "utf8" });
  const missing = stdout.split("\n").filter((l) => /^\s*\d+\s+src\//.test(l) && !NOT_YET.test(l));
  assert.deepEqual(missing, []);
  assert.doesNotMatch(stdout, /two texts/);
});
