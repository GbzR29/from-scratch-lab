// ── Full-screen experiences ──────────────────────────────────────────────────

import assert from "node:assert/strict";
import { test } from "node:test";
import { slug } from "@/components/lesson/headingId";
import { gapText } from "@/lib/explore/chaosText";
import { advance, energy, gap, release, STEP } from "@/lib/explore/doublePendulum";
import { read } from "./sources";

const START = (120 * Math.PI) / 180;

/** Seconds until the tips are 20 cm apart, or null. */
function parting(angle: number, count: number, spread: number, limit: number) {
  const s = release(angle, angle, count, spread);
  for (let n = 1; n * STEP <= limit; n++) {
    advance(s);
    if (gap(s) > 0.2) return n * STEP;
  }
  return null;
}

test("chaos: the words match the numbers of the start", () => {
  assert.equal(gapText(gap(release(START, START, 2, 1e-6)), "pt"), "0,0010 mm");
  assert.equal(gapText(gap(release(START, START, 240, 1e-6)), "en"), "0.0010 mm");
  assert.equal(gapText(gap(release(START, START, 2, 1e-9)), "en"), "0.0000010 mm");
});

test("chaos: a few seconds, a few more with a thousand times the precision, never from low down", () => {
  const one = parting(START, 2, 1e-6, 60)!, two = parting(START, 2, 1e-9, 60)!;
  assert.ok(one > 5 && one < 20, `${one} s`);
  assert.ok(two > one && two - one < 10, `${two} s`);
  assert.equal(parting(START / 4, 2, 1e-6, 20), null);
});

test("chaos: the pendulums keep their energy, so the parting is not an error piling up", () => {
  const s = release(START, START, 2, 1e-6), e = energy(s, 0);
  for (let n = 0; n < 30 / STEP; n++) advance(s);
  assert.ok(Math.abs(energy(s, 0) - e) < 1e-4);
});

test("chaos: its last link is a section of the lesson", () => {
  const section = read("src/components/explore/chaos/ChaosExperience.tsx").match(/section: "([\w-]+)"/)![1];
  assert.ok([...read("src/lib/tracks/physics/chapters/chaos.tsx").matchAll(/<H2>\{tx\(t, "[\w]+", "([^"]+)"\)/g)].some((m) => slug(m[1]) === section));
});
