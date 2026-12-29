// Live numbers for the lessons modes, chords, progressions and melody-form:
// the LiveFormula compute functions.

import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { CHORD_SIZES, MODES, fifth, keyChord, modeSignature, chordSymbol, nameOf } from "@/components/lesson/figures/music/harmony";
import { chordName } from "@/components/lesson/figures/music/chordNames";
import { modeName } from "@/components/lesson/figures/music/modeNames";

const r = String.raw;
const M = [0, 2, 4, 5, 7, 9, 11];
const texNote = (s: string) => s.replace(/♯/g, r`}{\sharp}\text{`).replace(/♭/g, r`}{\flat}\text{`).replace(/°/g, r`}^{\circ}\text{`);
const text = (s: string) => r`\text{${texNote(s)}}`;
const par = (n: number) => (n < 0 ? `(${n})` : String(n));

/** Home note + mode → the signature. */
export const modeSignNumbers = (t?: TrackTranslations) => (v: Record<string, number>) => {
  const m = MODES[v.m], p = modeSignature(m.id, v.r);
  const signs = p === 0 ? tx(t, "musMod_lvNone", "no signs") : `${Math.abs(p)} ${p > 0 ? tx(t, "musMod_lvSharps", "sharp(s)") : tx(t, "musMod_lvFlats", "flat(s)")}`;
  return {
    tex: r`\begin{gathered} p = ${v.r} - ${par(m.f)} = \amber{${p}} \quad (\text{${signs}}) \\ ${text(nameOf(fifth(v.r)))}\ \text{${modeName(t, m.id)}} \;=\; \text{${tx(t, "musMod_lvNotes", "the notes of")}}\ ${text(nameOf(fifth(p)))}\ \text{${tx(t, "musMod_lvMajor", "major")}} \end{gathered}`,
  };
};

/** Key + degree → the two thirds and the chord. */
export const degreeChordNumbers = (t?: TrackTranslations) => (v: Record<string, number>) => {
  const at = (k: number) => M[(k - 1) % 7] + 12 * Math.floor((k - 1) / 7), k = v.k, c = keyChord(fifth(v.p), "major", k);
  const [, third, fifthSize] = CHORD_SIZES[c.q];
  return {
    tex: r`\begin{gathered} M(${k + 2}) - M(${k}) = ${at(k + 2)} - ${at(k)} = \red{${third}}, \qquad M(${k + 4}) - M(${k + 2}) = ${at(k + 4)} - ${at(k + 2)} = \red{${fifthSize - third}} \\ ${third} + ${fifthSize - third}:\ \text{${chordName(t, c.q)}} \;\Rightarrow\; ${text(c.numeral)} = \amber{${text(chordSymbol(c.root, c.q))}} \end{gathered}`,
  };
};

/** Bars, beats per bar and tempo → how long the music lasts. */
export const formLengthNumbers = (v: Record<string, number>) => {
  const s = v.B * v.b * 60 / v.q;
  return { tex: r`T = \frac{${v.B} \times ${v.b} \times 60}{${v.q}} = \amber{${s.toFixed(1)}\ \text{s}} \;=\; ${Math.floor(Math.round(s) / 60)}\ \text{min}\ ${Math.round(s) % 60}\ \text{s}` };
};
