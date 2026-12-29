// ── Full-screen experiences ──────────────────────────────────────────────────

import assert from "node:assert/strict";
import { test } from "node:test";
import { slug } from "@/components/lesson/headingId";
import { gapText } from "@/lib/explore/chaosText";
import { advance, energy, gap, release, STEP } from "@/lib/explore/doublePendulum";
import { COINS, ROUND, habitOf, longestStreak, tellOf, tossCoin } from "@/lib/explore/coins";
import { ATOMS, cardsToPass, factorial, GALAXY_ATOMS, GOOGOL, missing, shuffled, timesText } from "@/lib/explore/deck";
import { EXPERIENCES } from "@/lib/explore/experiences";
import { createRecording, PARTED, RATE } from "@/lib/explore/recording";
import { CROSSING, FALL, INSIDE, radiusAt, redshiftAt, RS_TIME, seenAt, speedAt, tideAt, watchAt } from "@/lib/explore/fall";
import { FALL_TEXT } from "@/lib/explore/fallText";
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

test("no animation starts with a negative time step: the first frame can be older than performance.now()", () => {
  const loops = ["components/explore/blackhole/FallExperience.tsx", "components/explore/previews/BlackHolePreview.tsx",
    "components/explore/chaos/stage.ts", "components/explore/deck/stage.ts", "components/explore/gpu/stage.ts", "components/explore/random/stage.ts", "components/lesson/kit/figure.tsx"];
  for (const file of loops) {
    const steps = read(`src/${file}`).split("\n").filter((l) => /Math\.min\((0?\.\d+|50), *(\(now - last\)|real)/.test(l));
    assert.ok(steps.length, `${file}: no time step found`);
    for (const l of steps) assert.match(l, /Math\.max\(0, *Math\.min\(/, `${file}: ${l.trim()}`);
  }
});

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

test("chaos: the recording is the simulation, at any instant and back in time", () => {
  const rec = createRecording(START, START, 2, 1e-6), s = release(START, START, 2, 1e-6), now = new Float32Array(4);
  rec.reach(12);
  assert.ok(Math.abs(rec.partedAt! - parting(START, 2, 1e-6, 60)!) <= 1 / RATE + 1e-9);
  for (let n = 1; n * STEP <= 10; n++) {
    advance(s);
    // Every fifth step is a sample and the others fall between two; a millimetre is a fifth of a pixel
    if (n % 7) continue;
    rec.pose(n * STEP, now);
    const x = Math.sin(now[0]) + Math.sin(now[1]), y = Math.cos(now[0]) + Math.cos(now[1]);
    const off = Math.hypot(x - Math.sin(s[0]) - Math.sin(s[1]), y - Math.cos(s[0]) - Math.cos(s[1]));
    assert.ok(off < 1e-3, `${off} m at ${n * STEP} s`);
  }
  assert.ok(rec.gap(rec.partedAt!) > PARTED && rec.gap(rec.partedAt! - 2 / RATE) < PARTED);
  assert.ok(Math.abs(rec.gap(0) - gap(release(START, START, 2, 1e-6))) < 1e-15);
  rec.pose(0, now);
  assert.ok(Math.abs(now[0] - START) < 1e-6);
});

test("chaos: no jump between frames, whatever the refresh rate of the screen", () => {
  const rec = createRecording(START, START, 2, 1e-6), a = new Float32Array(4), b = new Float32Array(4), c = new Float32Array(4);
  rec.reach(6);
  for (const hz of [60, 90, 144, 165, 240]) for (let n = 1; n < 5 * hz; n++) {
    rec.pose((n - 1) / hz, a); rec.pose(n / hz, b); rec.pose((n + 1) / hz, c);
    // The speed on screen changes by the real acceleration only; whole steps per frame gave 2 rad/s and more at 165 Hz
    const change = Math.abs(c[1] - 2 * b[1] + a[1]) * hz;
    assert.ok(change < 0.8, `${change} rad/s at ${n / hz} s, ${hz} Hz`);
  }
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

test("black hole: the fall adds up on both clocks", () => {
  assert.ok(Math.abs(radiusAt(CROSSING) - 1) < 1e-12 && Math.abs(radiusAt(FALL)) < 1e-12);
  // Small steps of dτ = −dr/v and dt = dτ/(1 − v), against the closed formulas
  const h = 1e-3;
  let r = radiusAt(0), far = 0;
  for (let k = 0; k < 30 / h; k++) {
    const mid = r - (h / 2 / RS_TIME) * speedAt(r);
    far += h / redshiftAt(mid);
    r -= (h / RS_TIME) * speedAt(mid);
  }
  assert.ok(Math.abs(r - radiusAt(30)) < 1e-5, `r ${r}`);
  assert.ok(Math.abs(far - seenAt(30)) < 0.05, `${far} s`);
  assert.equal(seenAt(0), 0);
  assert.equal(seenAt(CROSSING), Infinity);
  assert.ok(Math.abs(watchAt(seenAt(25)) - 25) < 1e-6);
  assert.ok(watchAt(1e4) < CROSSING);
});

test("black hole: the numbers in its words and in the lesson", () => {
  assert.equal(CROSSING.toFixed(1), "31.8");
  assert.equal(INSIDE.toFixed(1), "28.2");
  assert.equal(RS_TIME.toFixed(1), "42.4");
  assert.equal(radiusAt(0).toFixed(2), "1.65");
  assert.equal((RS_TIME * 299792.458 / 1e6).toFixed(1), "12.7");
  assert.equal(Math.round((INSIDE / 4.3e6) * 10 * 1e6), 66);
  // The stretching: unnoticed at the horizon, one g in the last third of a second, nine with a tenth to go
  const last = (s: number) => tideAt(radiusAt(FALL - s)) / 9.8;
  assert.equal(tideAt(1).toFixed(3), "0.001");
  assert.ok(last(1 / 3) < 1 && last(0.29) > 1, `${last(1 / 3)} ${last(0.29)}`);
  assert.equal(Math.round(last(0.1)), 9);
  assert.ok(Math.abs(tideAt(1) * (4.3e5) ** 2 / 2e8 - 1) < 0.05);
  for (const lang of ["en", "pt"] as const) assert.match(FALL_TEXT[lang].aimBody, /4[.,]3 mi/);
});

test("black hole: the first step of a falling camera's ray keeps the light's energy, on both sides of the horizon", () => {
  // The shader starts at v = n + w·r̂ with energy E = 1 + w·n_r; a light path obeys ṙ² = E² − (h²/r²)(1 − 1/r)
  assert.match(read("src/components/lesson/figures/blackhole/blackholeShader.ts"), /v = n \+ w \* rh;\s+own = 1\.0 \+ w \* nr;/);
  for (const r of [1.65, 1, 0.3]) for (const angle of [0.2, 1.2, 2.6]) {
    const w = speedAt(r), nr = Math.cos(angle), h = r * Math.sin(angle), E = 1 + w * nr;
    assert.ok(Math.abs((nr + w) ** 2 - (E * E - (h * h / (r * r)) * (1 - 1 / r))) < 1e-12);
  }
});

test("every experience ends in a section of its lesson", () => {
  for (const [id, { lesson }] of Object.entries(EXPERIENCES)) {
    const track = TRACK_CATALOG.find((t) => t.path === lesson.track)!.id;
    const source = read(`src/lib/tracks/${track}/chapters/${lesson.chapter}.tsx`);
    const heading = [...source.matchAll(/<H[23]>\{tx\(t, "\w+", "([^"]+)"\)/g)].find((m) => slug(m[1]) === lesson.section);
    assert.ok(heading, id);
    // Whoever comes from the experience is not invited to it again. (In "random" the card follows the explanation.)
    if (id !== "random") assert.ok(source.indexOf(`<ExploreCard id="${id}"`) < heading.index, id);
  }
});
