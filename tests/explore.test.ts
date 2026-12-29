// ── Full-screen experiences ──────────────────────────────────────────────────

import assert from "node:assert/strict";
import { test } from "node:test";
import { slug } from "@/components/lesson/headingId";
import { gapText } from "@/lib/explore/chaosText";
import { advance, energy, gap, release, STEP } from "@/lib/explore/doublePendulum";
import { COINS, ROUND, habitOf, longestStreak, tellOf, tossCoin } from "@/lib/explore/coins";
import { EXPERIENCES } from "@/lib/explore/experiences";
import { BELIEF, HABIT, play, type Press } from "@/lib/explore/guesser";
import { RANDOM_TEXT } from "@/lib/explore/randomText";
import { TRACK_CATALOG } from "@/lib/tracks/catalog";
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

const score = (s: Press[]) => play(s).filter(Boolean).length;
const mean = (n: number, f: () => number) => Array.from({ length: n }, f).reduce((a, b) => a + b) / n;
/** Somebody who switches sides with chance `odds` after 1, 2, 3 or more equal presses. */
function person(odds: number[]): Press[] {
  const s: Press[] = [];
  for (let run = 0; s.length < ROUND;) {
    const before = s[s.length - 1] ?? 0, change = Math.random() < (run ? odds[Math.min(run, odds.length) - 1] : 0.5);
    s.push((change ? 1 - before : before) as Press);
    run = change ? 1 : run + 1;
  }
  return s;
}

test("random: against coins the machine gets half, with the spread the lesson gives", () => {
  const scores = Array.from({ length: COINS }, () => tossCoin().score);
  const m = scores.reduce((a, b) => a + b) / COINS, sd = Math.sqrt(scores.reduce((a, b) => a + (b - m) ** 2, 0) / COINS);
  assert.ok(Math.abs(m - 50) < 1, `mean ${m}`);
  assert.ok(Math.abs(sd - 5) < 0.6, `spread ${sd}`);
});

test("random: a habit gives the player away, and a pattern gives them away completely", () => {
  assert.ok(mean(400, () => score(person([0.55, 0.68, 0.8, 0.92]))) > 57);
  assert.ok(score(Array.from({ length: ROUND }, (_, i) => (i % 2) as Press)) >= 98);
  assert.ok(score(Array.from({ length: ROUND }, () => 1 as Press)) >= 90);
  assert.ok(score(Array.from({ length: ROUND }, (_, i) => (i % 3 ? 1 : 0) as Press)) >= 85);
});

test("random: it names the habit that stands out, and none when none does", () => {
  const coins = Array.from({ length: COINS }, tossCoin);
  const zigzag = Array.from({ length: ROUND }, (_, i) => (i % 2) as Press);
  assert.deepEqual(tellOf(zigzag, coins), { kind: "Switch", a: 99, b: 99 });
  assert.equal(tellOf(Array.from({ length: ROUND }, () => 0 as Press), coins)?.kind, "Left");
  assert.ok(coins.filter((c) => c.habit >= habitOf(person([0.55, 0.9, 0.95, 1])).far).length <= 50);
  assert.equal(longestStreak([1, 1, 0, 0, 0, 1]), 3);
  for (const lang of ["en", "pt"] as const) for (const kind of ["Run", "Stay", "Switch", "Repeat", "Left", "Right", "Streak"] as const) {
    assert.match(RANDOM_TEXT[lang][`tell${kind}`], /\{a\}.*\{b\}/);
  }
});

test("random: the lesson quotes the machine's own numbers", () => {
  const lesson = read("src/lib/tracks/math/chapters/chains-with-memory.tsx");
  assert.ok(lesson.includes(`${HABIT[0]} after one press, ${HABIT[1]} after two equal ones, ${HABIT[2]} after three or more`));
  assert.ok(lesson.includes(`the machine uses b = ${BELIEF}`));
  assert.equal((11 + BELIEF * HABIT[1]) / (14 + BELIEF), 0.745);
});

test("every experience ends in a section of its lesson", () => {
  for (const [id, { lesson }] of Object.entries(EXPERIENCES)) {
    const track = TRACK_CATALOG.find((t) => t.path === lesson.track)!.id;
    const source = read(`src/lib/tracks/${track}/chapters/${lesson.chapter}.tsx`);
    assert.ok([...source.matchAll(/<H2>\{tx\(t, "\w+", "([^"]+)"\)/g)].some((m) => slug(m[1]) === lesson.section), id);
  }
});
