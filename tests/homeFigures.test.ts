// The home page's deck of figures (components/home/hero). Node cannot load its
// components (.tsx), so the deck is read as text.

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { TRACK_ART } from "@/lib/tracks/art";
import { TRACK_CATALOG } from "@/lib/tracks/catalog";
import { homeTranslations } from "@/lib/i18n/home/homeTranslations";
import { EDGE, GALAXIES } from "@/components/lesson/figures/blackhole/deepSkyShader";
import { SNOW_DEFAULT } from "@/components/lesson/figures/snow/deformScene";
import { dot, forwardFrom } from "@/components/lesson/kit/gl/gl";

const HERO = "src/components/home/hero/";
const source = (name: string) => readFileSync(`${HERO}${name}.tsx`, "utf8");

const DECK = [...readFileSync(`${HERO}deck.ts`, "utf8").matchAll(/^  \{ Figure: (\w+)(?:, lesson: \{ track: "(\w+)", chapter: "([\w-]+)" \})?(, webgl: true)? \},$/gm)]
  .map(([, name, track, chapter, webgl]) => ({ name, track, chapter, webgl: !!webgl }));

test("every figure of the home page that names a lesson links to one that exists, with a title in Portuguese", async () => {
  assert.equal(DECK.length, 16);
  assert.equal(DECK[0].name, "Terrain");   // what "play" on the engraving opens
  for (const { track, chapter } of DECK.filter(d => d.track)) {
    const id = TRACK_CATALOG.find(t => t.path === track)?.id;
    assert.ok(id, track);
    assert.ok(readFileSync(`src/lib/tracks/${id}/index.tsx`, "utf8").includes(`id: "${chapter}"`), `${track}/${chapter}`);
    const pt = (await import(`@/lib/tracks/${id}/i18n/pt/_track`)).default as { titles: Record<string, string> };
    assert.ok(pt.titles[chapter], `${track}/${chapter} in Portuguese`);
    assert.match(readFileSync(`${HERO}deck.ts`, "utf8"), new RegExp(`${id}: ${id}Pt`));
  }
});

test("two WebGL figures never follow each other, so each step of the hero loads one scene at most", () => {
  const webgl = DECK.map(({ name }) => source(name).includes("<GLStage"));
  // the mark in the deck is what a browser without WebGL2 skips
  assert.deepEqual(DECK.map((d) => d.webgl), webgl);
  assert.equal(webgl.filter(Boolean).length, 4);
  webgl.forEach((is, i) => assert.ok(!(is && webgl[(i + 1) % webgl.length]), DECK[i].name));
});

test("every text of the home figures exists in English and Portuguese", () => {
  const { en, pt } = homeTranslations as unknown as Record<string, Record<string, string>>;
  for (const { name } of DECK) {
    for (const [, key] of source(name).matchAll(/ui\.(\w+) \?\?/g)) assert.ok(en[key] && pt[key], key);
  }
});

test("the snow figure quotes the depth its scene really uses", () => {
  assert.match(source("Snowball"), new RegExp(`SNOW_SINK = ${SNOW_DEFAULT.sink};`));
});

test("the galaxies of the deep sky do not overlap, since the shader draws one per direction", () => {
  GALAXIES.forEach((a, i) => GALAXIES.slice(i + 1).forEach((b, j) => {
    const apart = Math.acos(dot(forwardFrom(a.yaw, a.pitch), forwardFrom(b.yaw, b.pitch)));
    assert.ok(apart > EDGE * (a.radius + b.radius), `galaxies ${i} and ${i + 1 + j}`);
  }));
});

test("every track has its engraving, tint and short description in both languages", () => {
  const { en, pt } = homeTranslations as unknown as Record<string, Record<string, string>>;
  assert.deepEqual(Object.keys(TRACK_ART).sort(), TRACK_CATALOG.map((t) => t.id).sort());
  for (const { id } of TRACK_CATALOG) {
    assert.ok(existsSync(`public/home/${id}.webp`), id);
    assert.ok(en[`trackShort_${id}`] && pt[`trackShort_${id}`], id);
  }
});
