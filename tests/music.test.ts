// ── The maths of the harmony lessons (figures/music/harmony.ts) ───────────────

import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BRIGHTNESS, CHORD_SIZES, FORMS, MODES, ODE, bassOf, chordOn, chordSymbol, fifth, fifthOf, inChord, invert, keyChord, keyNo, modeScale, modeSignature,
  modeSizes, nameOf, noteRole, pentaScale, transform, travel, voiceRun, type ChordQ,
} from "@/components/lesson/figures/music/harmony";

const names = (xs: { d: number; a: number }[]) => xs.map(x => nameOf(x as never)).join(" ");
const pc = (m: number) => ((m % 12) + 12) % 12;
const C = fifth(0);

test("line of fifths: a place and its name go both ways", () => {
  for (let q = -10; q <= 14; q++) assert.equal(fifthOf(fifth(q)), q);
  assert.equal(names([-2, -1, 0, 6].map(q => fifth(q))), "B♭ F C F♯");
});

test("modes: each one is its major key's notes from another degree", () => {
  assert.equal(names(modeScale("dorian", fifth(2))), "D E F G A B C D");
  assert.equal(names(modeScale("phrygian", C)), "C D♭ E♭ F G A♭ B♭ C");
  for (const { id, f } of MODES) for (const p of [-2, 0, 3]) {
    const mode = new Set(modeScale(id, fifth(p + f)).map(nameOf)), major = new Set(modeScale("ionian", fifth(p)).map(nameOf));
    assert.deepEqual([...mode].sort(), [...major].sort());
    assert.equal(modeSignature(id, p + f), p);
  }
});

test("modes: from bright to dark, one degree falls a half step each time", () => {
  BRIGHTNESS.slice(1).forEach((id, i) => {
    const a = modeSizes(BRIGHTNESS[i]), b = modeSizes(id), moved = a.map((s, k) => s - b[k]).filter(Boolean);
    assert.deepEqual(moved, [1]);
  });
});

test("pentatonics: no half steps, and the black keys are F♯ major pentatonic", () => {
  for (const id of ["major", "minor"] as const) {
    const ks = pentaScale(id, C).map(keyNo);
    assert.ok(ks.slice(1).every((k, i) => k - ks[i] >= 2));
  }
  assert.deepEqual(new Set(pentaScale("major", fifth(6)).map(n => pc(keyNo(n)))), new Set([1, 3, 6, 8, 10]));
  assert.equal(names(pentaScale("minor", fifth(3))), "A C D E G A");
});

test("chords: spelling, symbols and inversions", () => {
  assert.equal(names(chordOn(C, "dim7")), "C E♭ G♭ B♭♭");
  assert.equal(names(chordOn(fifth(4), "aug")), "E G♯ B♯");
  const first = invert(chordOn(C, "maj"), 1);
  assert.equal(names(first), "E G C");
  assert.equal(chordSymbol(C, "maj", first[0]), "C/E");
  for (const q of Object.keys(CHORD_SIZES) as ChordQ[]) for (let n = 0; n < CHORD_SIZES[q].length; n++) {
    const ks = invert(chordOn(fifth(-3), q), n).map(keyNo);
    assert.ok(ks.every((k, i) => i === 0 || k > ks[i - 1]));
  }
});

test("the chords of a key: major, minor, and the raised 7th", () => {
  const row = (mode: "major" | "minor") => [1, 2, 3, 4, 5, 6, 7].map(k => keyChord(C, mode, k).numeral).join(" ");
  assert.equal(row("major"), "I ii iii IV V vi vii°");
  assert.equal(row("minor"), "i ii° III iv v VI VII");
  const v7 = keyChord(fifth(3), "minor", 5, { lead: true, seventh: true });
  assert.equal(names(v7.notes), "E G♯ B D");
  assert.equal(v7.numeral, "V7");
  assert.equal([1, 2, 3, 4, 5, 6, 7].map(k => keyChord(C, "major", k, { seventh: true }).numeral).join(" "), "Imaj7 ii7 iii7 IVmaj7 V7 vi7 viiø7");
  // the six major and minor chords are three neighbours on the circle and their relative minors
  for (const p of [-5, 0, 6]) {
    const at = (k: number) => fifthOf(keyChord(fifth(p), "major", k).root) - p;
    assert.deepEqual([4, 1, 5].map(at), [-1, 0, 1]);
    assert.deepEqual([2, 6, 3].map(at), [2, 3, 4]);
  }
});

test("voice leading: the numbers the lesson quotes, and the right notes in every chord", () => {
  const cs = [1, 5, 6, 4].map(k => keyChord(C, "major", k)), sum = (vs: number[][]) => vs.slice(1).reduce((s, v, i) => s + travel(vs[i], v), 0);
  const smooth = voiceRun(cs, true), blocks = voiceRun(cs, false);
  assert.equal(sum(smooth), 9);
  assert.equal(sum(blocks), 31);
  for (const vs of [smooth, blocks]) vs.forEach((v, i) => assert.deepEqual(new Set(v.map(pc)), new Set(cs[i].notes.map(n => pc(keyNo(n))))));
  for (const c of cs) assert.ok(bassOf(c) >= 40 && bassOf(c) <= 51);
});

test("melody: roles, moves and Beethoven's bars", () => {
  assert.equal(noteRole(0, 1, 2, 1), "passing");
  assert.equal(noteRole(2, 3, 2, 1), "neighbour");
  assert.equal(noteRole(3, 3, 2, 1), "suspension");
  assert.equal(noteRole(2, 1, 1, 1), "anticipation");
  assert.equal(noteRole(0, 3, 2, 1), "free");
  assert.equal(noteRole(null, 4, null, 5), "chord");
  const m = [{ x: 4, beats: 1 }, { x: 2, beats: 2 }];
  assert.deepEqual(transform(transform(m, "invert"), "invert"), m);
  assert.deepEqual(transform(m, "invert").map(n => n.x), [4, 6]);
  // the figure's note says every bar of the tune starts on a chord tone
  for (const f of ODE) {
    let at = 0;
    for (const n of f.notes) { if (at % 4 === 0) assert.ok(inChord(n.x, f.chords[at / 2])); at += n.beats; }
  }
  for (const f of ODE) { assert.equal(f.notes.reduce((s, n) => s + n.beats, 0), 16); assert.equal(f.chords.length, 8); }
  const bars = (id: keyof typeof FORMS) => FORMS[id].sections.reduce((s, x) => s + x.bars.length, 0);
  assert.deepEqual([bars("blues"), bars("aaba"), bars("song")], [12, 32, 48]);
});
