// ── Full-screen experiences ──────────────────────────────────────────────────

import assert from "node:assert/strict";
import { test } from "node:test";
import { slug } from "@/components/lesson/headingId";
import { gapText } from "@/lib/explore/chaosText";
import { advance, energy, gap, release, STEP } from "@/lib/explore/doublePendulum";
import { COINS, ROUND, habitOf, longestStreak, tellOf, tossCoin } from "@/lib/explore/coins";
import { ATOMS, cardsToPass, factorial, GALAXY_ATOMS, GOOGOL, missing, shuffled, timesText } from "@/lib/explore/deck";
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

test("deck: the factorials and the two limits", () => {
  assert.equal(factorial(0), BigInt(1));
  assert.equal(String(factorial(52)), "80658175170943878571660636856403766975289505440883277824000000000000");
  assert.equal(cardsToPass(ATOMS), 59);
  assert.equal(cardsToPass(GOOGOL), 70);
  // The lesson: 2²²⁵ < 52! < 2²²⁶
  assert.equal(factorial(52).toString(2).length, 226);
});

test("deck: the numbers in its words", () => {
  const near = (a: number, b: number) => Math.abs(a / b - 1) < 0.005;
  // 8 billion people, one shuffle a second for 13.8 billion years: 1 in 10⁴⁰
  const chance = Number(factorial(52)) / (8e9 * 13.8e9 * 365.25 * 86400);
  assert.equal(Math.round(Math.log10(chance)), 40);
  // "about as many atoms in the stars of the Milky Way"
  const galaxies = Number(factorial(52)) / GALAXY_ATOMS;
  assert.ok(galaxies > 0.5 && galaxies < 2, String(galaxies));
  assert.equal(timesText(missing(52, ATOMS), "pt"), "1,2 trilhão");
  assert.equal(timesText(missing(53, ATOMS), "en"), "23 billion");
  assert.equal(timesText(missing(58, ATOMS), "pt"), "43");
  assert.equal(timesText(missing(59, GOOGOL), "en"), "7.2 × 10¹⁹");
  assert.ok(near(Number(factorial(58)) / Number(factorial(52)), 2.91e10) && near(Number(factorial(59)) / Number(factorial(52)), 1.72e12));
  assert.ok(near(Number(factorial(69)), 1.71e98) && near(Number(factorial(70)), 1.2e100));
});

test("deck: a shuffle keeps the 52 cards and gives each place to any of them", () => {
  assert.deepEqual(shuffled().sort((a, b) => a - b), Array.from({ length: 52 }, (_, i) => i));
  const first = new Array(52).fill(0), rounds = 20800;
  for (let i = 0; i < rounds; i++) first[shuffled()[0]]++;
  const chi2 = first.reduce((s, k) => s + (k - rounds / 52) ** 2 / (rounds / 52), 0);
  assert.ok(chi2 < 110, `chi² ${chi2}`);                       // 51 degrees of freedom: past 110 about 3 times in a million
});

test("every experience ends in a section of its lesson", () => {
  for (const [id, { lesson }] of Object.entries(EXPERIENCES)) {
    const track = TRACK_CATALOG.find((t) => t.path === lesson.track)!.id;
    const source = read(`src/lib/tracks/${track}/chapters/${lesson.chapter}.tsx`);
    assert.ok([...source.matchAll(/<H2>\{tx\(t, "\w+", "([^"]+)"\)/g)].some((m) => slug(m[1]) === lesson.section), id);
  }
});
