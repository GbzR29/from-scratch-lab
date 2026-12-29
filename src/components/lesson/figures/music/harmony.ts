// ── Modes, chords, progressions, melody ───────────────────────────────────────
// The maths of the last four Music lessons, with no JSX so tests/music.test.ts
// can check it. A spelled note is a staff position d (C4 = 28) plus a sign a,
// as in accidentals.tsx; a name also has a place on the line of fifths
// (C = 0, G = 1, F = −1), as in scales.ts.

import { pitchClass } from "@/components/lesson/kit/audio/notes";
import type { Acc, Spelled } from "./accidentals";
import { LETTERS, WHITE_PCS } from "./names";

const mod = (x: number, n: number) => ((x % n) + n) % n;
/** The key (MIDI number) of a spelled note. */
export const keyNo = ({ d, a }: Spelled) => 12 * (Math.floor(d / 7) + 1) + WHITE_PCS[mod(d, 7)] + a;
export const SIGN: Record<number, string> = { [-2]: "♭♭", [-1]: "♭", 0: "", 1: "♯", 2: "♯♯" };
export const nameOf = ({ d, a }: Spelled) => LETTERS[mod(d, 7)] + SIGN[a];
/** The note at place q of the line of fifths, with its letter in the octave that starts at staff position `d0` (a C). */
export const fifth = (q: number, d0 = 28): Spelled => ({ d: d0 + mod(4 * q, 7), a: Math.floor((q + 1) / 7) as Acc });
/** The place of a spelled note on the line of fifths: the inverse of `fifth`. */
export const fifthOf = ({ d, a }: Spelled) => [0, 2, 4, -1, 1, 3, 5][mod(d, 7)] + 7 * a;
/** The note `steps` letters above `root` whose size from it is `size` half steps. */
export function above(root: Spelled, steps: number, size: number): Spelled {
  const d = root.d + steps;
  return { d, a: (keyNo(root) + size - keyNo({ d, a: 0 })) as Acc };
}

// ── Modes ─────────────────────────────────────────────────────────────────────
// Mode j is the major scale started on its degree j. `f` is that degree's place
// on the line of fifths from the major tonic, so the mode on a tonic at r has
// the notes, and the signature, of the major key at r − f.

export type ModeId = "ionian" | "dorian" | "phrygian" | "lydian" | "mixolydian" | "aeolian" | "locrian";
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
export const MODES: { id: ModeId; degree: number; f: number }[] = [
  { id: "ionian", degree: 1, f: 0 }, { id: "dorian", degree: 2, f: 2 }, { id: "phrygian", degree: 3, f: 4 }, { id: "lydian", degree: 4, f: -1 },
  { id: "mixolydian", degree: 5, f: 1 }, { id: "aeolian", degree: 6, f: 3 }, { id: "locrian", degree: 7, f: 5 },
];
/** From the brightest (most raised degrees) to the darkest: each lowers one more degree. */
export const BRIGHTNESS: ModeId[] = ["lydian", "ionian", "mixolydian", "dorian", "aeolian", "phrygian", "locrian"];
export const modeOf = (id: ModeId) => MODES.find(m => m.id === id)!;
/** Half steps from the tonic to degrees 1…7. */
export function modeSizes(id: ModeId) {
  const j = modeOf(id).degree - 1;
  return MAJOR.map((_, k) => MAJOR[(j + k) % 7] + (j + k >= 7 ? 12 : 0) - MAJOR[j]);
}
export const modeSignature = (id: ModeId, r: number) => r - modeOf(id).f;
/** Degrees 1…8 on a spelled tonic. */
export const modeScale = (id: ModeId, tonic: Spelled) => [...modeSizes(id), 12].map((s, k) => above(tonic, k, s));

// ── Pentatonics ───────────────────────────────────────────────────────────────

/** [letters above the tonic, half steps]: the major scale without 4 and 7, the minor without 2 and 6, and the minor with the blue note. */
export const PENTA = {
  major: [[0, 0], [1, 2], [2, 4], [4, 7], [5, 9]],
  minor: [[0, 0], [2, 3], [3, 5], [4, 7], [6, 10]],
  blues: [[0, 0], [2, 3], [3, 5], [4, 6], [4, 7], [6, 10]],
} as const;
export type PentaId = keyof typeof PENTA;
export const pentaScale = (id: PentaId, tonic: Spelled) => [...PENTA[id].map(([s, h]) => above(tonic, s, h)), above(tonic, 7, 12)];

// ── Chords ────────────────────────────────────────────────────────────────────
// A chord is thirds stacked on a root: letters 0, 2, 4 (and 6) above it.

export type ChordQ = "maj" | "min" | "dim" | "aug" | "maj7" | "dom7" | "min7" | "hdim7" | "dim7";
export const CHORD_SIZES: Record<ChordQ, number[]> = {
  maj: [0, 4, 7], min: [0, 3, 7], dim: [0, 3, 6], aug: [0, 4, 8],
  maj7: [0, 4, 7, 11], dom7: [0, 4, 7, 10], min7: [0, 3, 7, 10], hdim7: [0, 3, 6, 10], dim7: [0, 3, 6, 9],
};
export const SUFFIX: Record<ChordQ, string> = {
  maj: "", min: "m", dim: "°", aug: "+", maj7: "maj7", dom7: "7", min7: "m7", hdim7: "m7♭5", dim7: "°7",
};
export const chordOn = (root: Spelled, q: ChordQ) => CHORD_SIZES[q].map((s, i) => above(root, 2 * i, s));
/** Inversion n: the n lowest notes go up an octave. */
export const invert = (notes: Spelled[], n: number) => [...notes.slice(n), ...notes.slice(0, n).map(x => ({ ...x, d: x.d + 7 }))];
/** "C", "Am7", "C/E" (the note after the slash is the bass). */
export const chordSymbol = (root: Spelled, q: ChordQ, bass?: Spelled) =>
  nameOf(root) + SUFFIX[q] + (bass && nameOf(bass) !== nameOf(root) ? `/${nameOf(bass)}` : "");

// ── The chords of a key ───────────────────────────────────────────────────────

export type KeyMode = "major" | "minor";
const NATURAL = [0, 2, 3, 5, 7, 8, 10];
export type KeyChord = { deg: number; root: Spelled; q: ChordQ; notes: Spelled[]; numeral: string };

/**
 * The chord on degree `deg` (1…7) of a key: scale notes 1, 3, 5 (and 7) counted from it.
 * In minor, `lead` raises the key's 7th, the leading tone of the harmonic minor (E in A minor becomes major).
 */
export function keyChord(tonic: Spelled, mode: KeyMode, deg: number, { seventh = false, lead = false } = {}): KeyChord {
  const sizes = mode === "major" ? MAJOR : lead ? [...NATURAL.slice(0, 6), 11] : NATURAL;
  const at = (k: number) => above(tonic, k, sizes[k % 7] + 12 * Math.floor(k / 7));
  const notes = [0, 2, 4, 6].slice(0, seventh ? 4 : 3).map(i => at(deg - 1 + i));
  const shape = notes.map(n => keyNo(n) - keyNo(notes[0])).join();
  const q = (Object.keys(CHORD_SIZES) as ChordQ[]).find(k => CHORD_SIZES[k].join() === shape);
  if (!q) throw new Error(`no chord name for ${shape}`);      // i and III of the harmonic minor, with a seventh
  return { deg, root: notes[0], q, notes, numeral: numeral(deg, q) };
}
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"];
/** Upper case for a major third, lower case for a minor one, plus the sign of the quality. */
export function numeral(deg: number, q: ChordQ) {
  const up = CHORD_SIZES[q][1] === 4, base = up ? ROMAN[deg - 1] : ROMAN[deg - 1].toLowerCase();
  return base + { maj: "", min: "", dim: "°", aug: "+", maj7: "maj7", dom7: "7", min7: "7", hdim7: "ø7", dim7: "°7" }[q];
}

// ── Voice leading ─────────────────────────────────────────────────────────────
// Three upper voices over a bass that plays the root. From one chord to the
// next, `smooth` picks the arrangement that moves the voices least in total.

/** The pitch classes of the upper voices: the triad, or root, third and seventh (a 7th chord can spare its fifth). */
export const upperPcs = (c: Pick<KeyChord, "notes">) => (c.notes.length === 4 ? [0, 1, 3] : [0, 1, 2]).map(i => pitchClass(keyNo(c.notes[i])));

/** Close arrangements of three pitch classes with the lowest voice from `lo` and the highest up to `hi`. */
export function voicings(pcs: number[], lo = 53, hi = 79): number[][] {
  const out: number[][] = [];
  for (let m = lo; m <= hi; m++) {
    if (!pcs.includes(pitchClass(m))) continue;
    const rest = pcs.filter(p => p !== pitchClass(m)).map(p => m + mod(p - m, 12)).sort((a, b) => a - b);
    if (rest.every(x => x <= hi)) out.push([m, ...rest]);
  }
  return out;
}
/** Half steps the voices travel in total from one arrangement to the next. */
export const travel = (a: number[], b: number[]) => a.reduce((s, x, i) => s + Math.abs(x - b[i]), 0);

/** The upper voices of a run of chords, each as near as possible to the one before: any inversion (`smooth`), or root positions only. */
export function voiceRun(chords: Pick<KeyChord, "notes">[], smooth: boolean): number[][] {
  const out: number[][] = [];
  for (const c of chords) {
    const pcs = upperPcs(c), all = voicings(pcs), roots = all.filter(v => pitchClass(v[0]) === pcs[0]);
    const prev = out[out.length - 1];
    out.push(!prev ? roots.find(v => v[0] >= 57)! : (smooth ? all : roots).reduce((best, v) => (travel(prev, v) < travel(prev, best) ? v : best)));
  }
  return out;
}
/** The bass: the root between E2 and D♯3. */
export const bassOf = (c: Pick<KeyChord, "root">) => 40 + mod(keyNo(c.root) - 40, 12);

// ── Melody against a chord ────────────────────────────────────────────────────
// Melodies are staff steps x inside a key (tonic = 0, the octave = 7); a chord
// is the degree it is built on. A note outside the chord is named by how it
// comes and goes.

export type NoteRole = "chord" | "passing" | "neighbour" | "suspension" | "anticipation" | "free";
/** Is step x one of the 1, 3, 5 (or 7) of the chord on degree `deg`? */
export const inChord = (x: number, deg: number, seventh = false) => [0, 2, 4, ...(seventh ? [6] : [])].includes(mod(x - (deg - 1), 7));

export function noteRole(prev: number | null, x: number, next: number | null, deg: number, seventh = false): NoteRole {
  if (inChord(x, deg, seventh)) return "chord";
  if (prev === null || next === null) return "free";
  const a = x - prev, b = next - x;
  if (a === 0 && b === -1) return "suspension";
  if (Math.abs(a) === 1 && b === 0) return "anticipation";
  if (Math.abs(a) !== 1 || Math.abs(b) !== 1) return "free";
  return a === b ? "passing" : "neighbour";
}

/** A melody note: scale step and length in beats. */
export type Tone = { x: number; beats: number };
export type MotifMove = "repeat" | "up" | "down" | "invert" | "retro" | "augment";
export function transform(m: Tone[], move: MotifMove): Tone[] {
  if (move === "up" || move === "down") return m.map(n => ({ ...n, x: n.x + (move === "up" ? 1 : -1) }));
  if (move === "invert") return m.map(n => ({ ...n, x: 2 * m[0].x - n.x }));       // mirrored about its first note
  if (move === "retro") return [...m].reverse();
  if (move === "augment") return m.map(n => ({ ...n, beats: 2 * n.beats }));
  return m;
}
/** The MIDI key of step x of the major scale on tonic key `m0`. */
export const majorStep = (m0: number, x: number) => m0 + MAJOR[mod(x, 7)] + 12 * Math.floor(x / 7);

// ── Beethoven's tune (Symphony no. 9, 1824), four phrases of four bars ────────
// One chord degree per half bar.

const q = (...xs: number[]): Tone[] => xs.map(x => ({ x, beats: 1 }));
const A8 = [...q(2, 2, 3, 4, 4, 3, 2, 1, 0, 0, 1, 2)];
export const ODE: { id: "A" | "A'" | "B"; notes: Tone[]; chords: number[] }[] = [
  { id: "A", notes: [...A8, { x: 2, beats: 1.5 }, { x: 1, beats: 0.5 }, { x: 1, beats: 2 }], chords: [1, 1, 5, 5, 1, 1, 1, 5] },
  { id: "A'", notes: [...A8, { x: 1, beats: 1.5 }, { x: 0, beats: 0.5 }, { x: 0, beats: 2 }], chords: [1, 1, 5, 5, 1, 1, 5, 1] },
  {
    id: "B", chords: [5, 1, 5, 1, 5, 1, 6, 5],
    notes: [...q(1, 1, 2, 0, 1), { x: 2, beats: 0.5 }, { x: 3, beats: 0.5 }, ...q(2, 0, 1), { x: 2, beats: 0.5 }, { x: 3, beats: 0.5 }, ...q(2, 1, 0, 1), { x: -3, beats: 2 }],
  },
  { id: "A'", notes: [...A8, { x: 1, beats: 1.5 }, { x: 0, beats: 0.5 }, { x: 0, beats: 2 }], chords: [1, 1, 5, 5, 1, 1, 5, 1] },
];

// ── Song forms ────────────────────────────────────────────────────────────────
// Sections of whole bars, one chord degree per bar.

export type Section = { name: string; kind: string; bars: number[] };
const BLUES: Section[] = [
  { name: "a", kind: "a", bars: [1, 1, 1, 1] }, { name: "a", kind: "a2", bars: [4, 4, 1, 1] }, { name: "b", kind: "b", bars: [5, 4, 1, 5] },
];
const aaba = [1, 6, 2, 5, 1, 6, 5, 1], bridge = [4, 4, 1, 1, 2, 2, 5, 5];
const verse = [1, 1, 4, 4, 1, 1, 5, 5], chorus = [1, 5, 6, 4, 1, 5, 6, 4];
export const FORMS = {
  blues: { sections: BLUES },
  aaba: {
    sections: [["A", aaba], ["A", aaba], ["B", bridge], ["A", aaba]].map(([n, bars]) => ({ name: n as string, kind: (n as string).toLowerCase(), bars: bars as number[] })),
  },
  song: {
    sections: [["verse", verse], ["chorus", chorus], ["verse", verse], ["chorus", chorus], ["bridge", [6, 6, 4, 4, 2, 2, 5, 5]], ["chorus", chorus]]
      .map(([n, bars]) => ({ name: n as string, kind: n as string, bars: bars as number[] })),
  },
};
export type FormId = keyof typeof FORMS;
