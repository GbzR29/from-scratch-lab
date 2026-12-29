// ── Scenes of two objects (Generative AI, "What Colour Is the Moon?") ─────────
// public/models/composition.bin: a 24×12 RGB diffusion model trained by
// scripts/models/composition_model.py on pairs of drawings. It receives 16
// numbers, in one of two codes that the same network learned:
//   • loose words: one list with the shapes and colours present, the rest at 0;
//   • by object: 8 numbers for the left object and 8 for the right one.
// Also the judge that names what came out, and the figure's settings in a link.
// No React, so the tests can run it.

import { fromLink, packNumbers, unpackNumbers } from "@/components/lesson/kit/linkNumbers";
import { OUTLINES } from "./compositionShapes";
import { dense, floats, gaussian, generate, relu, type Denoiser, type Frame, type Layer } from "./model";

/** Side of one object's half; the picture is 2 · HALF wide. */
export const HALF = 12;
const HALF_D = HALF * HALF * 3, D = 2 * HALF_D;
const SIZES = [D + 16 + 2, 176, 176, D];
export const SCENE_BYTES = 4 * SIZES.slice(1).reduce((n, o, k) => n + SIZES[k] * o + o, 0);
export const SCENE_STEPS = 24;

/** Left shape, left colour, right shape, right colour. Shapes: moon, star, heart, square. Colours: red, blue, yellow, green. */
export type Scene = readonly [number, number, number, number];

export const swapColours = ([f, c, g, d]: Scene): Scene => [f, d, g, c];

export function readComposition(buf: ArrayBuffer): Denoiser {
  if (buf.byteLength !== SCENE_BYTES) throw new Error(`expected ${SCENE_BYTES} bytes, got ${buf.byteLength}`);
  const take = floats(buf);
  const [l1, l2, l3] = [0, 1, 2].map((k): Layer => {
    const i = SIZES[k], o = SIZES[k + 1];
    return { i, o, w: take(i * o), b: take(o) };
  });
  return {
    size: D, cond: 16, lo: 0, hi: 1, pixel: (v) => v,
    guess(x, cond, a, s) {
      const input = new Float32Array(SIZES[0]);
      input.set(x);
      for (let c = 0; c < 16; c++) input[D + c] = 7 * cond[c];
      input[D + 16] = 3 * a;
      input[D + 17] = 3 * s;
      return dense(l3, relu(dense(l2, relu(dense(l1, input)))));
    },
  };
}

/** The 16 zeros and ones the network receives. Loose words all go to the first block. */
export function sceneCode([f, c, g, d]: Scene, loose: boolean): Float32Array {
  const v = new Float32Array(16), right = loose ? 0 : 8;
  v[f] = v[4 + c] = v[right + g] = v[right + 4 + d] = 1;
  return v;
}

/** Every step from the seed's noise to the scene. */
export const paintScene = (net: Denoiser, scene: Scene, seed: number, loose: boolean): Frame[] =>
  generate(net, { cond: sceneCode(scene, loose), seed, steps: SCENE_STEPS, start: gaussian(seed, D) });

/** Mean distance between the values of two images. */
export const difference = (a: Float32Array, b: Float32Array) => a.reduce((sum, v, i) => sum + Math.abs(v - b[i]), 0) / a.length;

/** The network keeps the left half before the right one; the screen wants whole rows. */
export function toRows(x: Float32Array): Float32Array {
  const out = new Float32Array(D), w = HALF * 3;
  for (let row = 0; row < HALF; row++) for (let side = 0; side < 2; side++) {
    out.set(x.subarray(side * HALF_D + row * w, side * HALF_D + (row + 1) * w), (2 * row + side) * w);
  }
  return out;
}

// ── The judge ────────────────────────────────────────────────────────────────

const COLOUR_RGB = [[1, 0.18, 0.16], [0.14, 0.57, 1], [1, 0.8, 0.125], [0.17, 0.94, 0.58]];
const SILHOUETTES = OUTLINES.map((text) => (text.match(/../g) ?? []).map((v) => Number(v) / 100));

const dot = (a: ArrayLike<number>, b: ArrayLike<number>) => {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += a[i] * b[i];
  return sum;
};
const likeness = (x: number[], refs: number[][]) => refs.map((y) => dot(x, y) / (Math.sqrt(dot(x, x) * dot(y, y)) || 1));
const best = (scores: number[]) => scores.indexOf(Math.max(...scores));

/** Cosine similarity of one half (0 left, 1 right) with each of the four outlines and the four colours. */
export function judgeScores(x: Float32Array, side: number) {
  const rgb = [0, 0, 0], light: number[] = [];
  for (let i = side * HALF_D; i < (side + 1) * HALF_D; i += 3) {
    light.push(Math.max(x[i], x[i + 1], x[i + 2]));
    for (let c = 0; c < 3; c++) rgb[c] += x[i + c];
  }
  return { shapes: likeness(light, SILHOUETTES), colours: likeness(rgb, COLOUR_RGB) };
}

/** What the judge reads in a finished image. It always answers, even in front of a smudge. */
export function judge(x: Float32Array): Scene {
  const [l, r] = [0, 1].map((side) => judgeScores(x, side));
  return [best(l.shapes), best(l.colours), best(r.shapes), best(r.colours)];
}

export const sameScene = (a: Scene, b: Scene) => a.every((v, i) => v === b[i]);

// ── The figure's settings in a link (?scene=…) ───────────────────────────────
// v version · f, c left shape and colour · g, d right shape and colour · s seed ·
// k step. In links people have sent: never rename a letter or reorder a list.

export const SCENE_LINK = "scene";
export type SceneSettings = { scene: Scene; seed: number; step: number };
/** Step 0, so the reader sees the noise and can predict before the answer. */
export const SCENE_START: SceneSettings = { scene: [0, 0, 1, 1], seed: 1, step: 0 };
export const MAX_SEED = 999;

export const sceneToLink = ({ scene: [f, c, g, d], seed, step }: SceneSettings): string =>
  packNumbers({ v: 1, f, c, g, d, s: seed, k: step }, 0);

export function sceneFromLink(text: string): SceneSettings {
  const n = unpackNumbers(text), { scene: [f, c, g, d], seed, step } = SCENE_START;
  if ((n.v ?? 1) !== 1) return SCENE_START;
  const whole = (v: number | undefined, max: number, fallback: number) => Math.round(fromLink(v, 0, max, fallback));
  return {
    scene: [whole(n.f, 3, f), whole(n.c, 3, c), whole(n.g, 3, g), whole(n.d, 3, d)],
    seed: whole(n.s, MAX_SEED, seed),
    step: whole(n.k, SCENE_STEPS, step),
  };
}
