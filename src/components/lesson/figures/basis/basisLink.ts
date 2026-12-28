// ── The matrix figure's settings in a link (?matrix=…) ───────────────────────
// a b c d the matrix [a b; c d] · x y the vector v · o what is drawn, as bits
// (1 vector v, 2 shape F, 4 det area). These letters are in links people have
// sent: never rename one; a new setting gets a new letter.

import { fromLink, packNumbers, unpackNumbers } from "@/components/lesson/kit/linkNumbers";
import { IDENTITY, LIMIT, PRESETS, rotAngle, type Mat, type Pt } from "./basisScene";

export const MATRIX_LINK = "matrix";

export type BasisState = { m: Mat; vec: Pt; show: { v: boolean; shape: boolean; area: boolean } };

// Six decimals: with fewer, a tiny matrix would arrive as the zero matrix
export const basisToLink = ({ m, vec, show }: BasisState): string =>
  packNumbers({ a: m.a, b: m.b, c: m.c, d: m.d, x: vec.x, y: vec.y, o: +show.v + 2 * +show.shape + 4 * +show.area }, 6);

export function basisFromLink(text: string): BasisState {
  const v = unpackNumbers(text);
  const num = (key: string, fallback: number) => fromLink(v[key], -LIMIT, LIMIT, fallback);
  const bits = Math.round(fromLink(v.o, 0, 7, 7));
  return {
    m: { a: num("a", IDENTITY.a), b: num("b", IDENTITY.b), c: num("c", IDENTITY.c), d: num("d", IDENTITY.d) },
    vec: { x: num("x", 2), y: num("y", 1) },
    show: { v: (bits & 1) !== 0, shape: (bits & 2) !== 0, area: (bits & 4) !== 0 },
  };
}

/** The preset button a matrix belongs to, with the angle when it is a rotation by whole degrees. */
export function presetOf(m: Mat): { id: string; angle?: number } | null {
  const same = PRESETS.find(p => p.id !== "rotate" && (["a", "b", "c", "d"] as const).every(k => Math.abs(p.m[k] - m[k]) < 1e-5));
  if (same) return { id: same.id };
  const turn = rotAngle(m);
  if (turn === null) return null;
  const deg = (turn * 180) / Math.PI, angle = Math.round(deg);
  return Math.abs(deg - angle) < 1e-3 ? { id: "rotate", angle } : null;
}
