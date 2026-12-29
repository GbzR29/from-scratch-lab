// ── One triangle, from bytes to pixels ───────────────────────────────────────
// The whole pipeline as plain functions: change a byte, the layout or a uniform and
// every later stage follows. The shaders here are the ones printed by code.ts: change both.

import { clipTriangle, rasterize, type Corner, type Covered, type Pt, type Vec4 } from "./raster";
import { fetchAttr, toBytes, withFloat, type Attr, type Fetched } from "./vertexFetch";

export type RGB01 = readonly [number, number, number];
export type FragmentKind = "blend" | "flat" | "stripes" | "depth";
export interface Uniforms { /** rad */ turn: number; scale: number; move: number; /** rad, about the vertical axis */ tilt: number }

export interface Scene {
  bytes: Uint8Array;
  pos: Attr; col: Attr;
  uniforms: Uniforms;
  fragment: FragmentKind;
  /** Framebuffer width; the height is 5/8 of it. */
  width: number;
  /** Depth of the grey box that is already in the framebuffer. */
  boxDepth: number;
  depthTest: boolean;
}

/** x y z r g b for each vertex: the triangle of the lesson "First Triangle". */
const VERTICES = [-0.6, -0.55, 0, 1, 0.27, 0.27, 0.65, -0.45, 0, 0.13, 0.77, 0.37, 0, 0.65, 0, 0.23, 0.51, 0.96];
export const FIELDS = ["x", "y", "z", "r", "g", "b"];
export const LAYOUT: { pos: Attr; col: Attr } = { pos: { size: 3, stride: 24, offset: 0 }, col: { size: 3, stride: 24, offset: 12 } };
export const WIDTHS = [16, 32, 96];
export const heightOf = (width: number) => (width * 5) / 8;
export const STILL: Uniforms = { turn: 0, scale: 1, move: 0, tilt: 0 };

export const startScene = (): Scene => ({
  bytes: toBytes(VERTICES), ...LAYOUT,
  uniforms: { turn: Math.PI / 15, scale: 1.6, move: 0.15, tilt: Math.PI / 6 },
  fragment: "blend", width: 32, boxDepth: 0.6, depthTest: true,
});

// ── The two shaders ──────────────────────────────────────────────────────────

export function vertexShader(aPos: readonly number[], u: Uniforms): Vec4 {
  const c = Math.cos(u.turn), s = Math.sin(u.turn), px = u.scale * aPos[0], py = u.scale * aPos[1];
  const x = c * px - s * py + u.move, y = s * px + c * py;
  const z = aPos[2] + x * Math.sin(u.tilt);
  return [x * Math.cos(u.tilt), y, z, 1 + 0.5 * z];
}

export const FLAT: RGB01 = [1, 0.53, 0.32];
const fract = (x: number) => x - Math.floor(x);
/** `y` and `depth` are gl_FragCoord.y and .z. */
export function fragmentShader(kind: FragmentKind, vColor: RGB01, y: number, depth: number): RGB01 {
  if (kind === "flat") return FLAT;
  if (kind === "depth") return [depth, depth, depth];
  if (kind === "blend") return vColor;
  const light = fract(y / 4) < 0.5 ? 0.35 : 1;
  return [vColor[0] * light, vColor[1] * light, vColor[2] * light];
}

// ── The grey box ─────────────────────────────────────────────────────────────

/** Its place, as fractions of the framebuffer. */
const BOX = { x0: 0.6, x1: 0.92, y0: 0.38, y1: 0.86 };
export const BOX_COLOR: RGB01 = [0.42, 0.45, 0.52];
/** What an empty pixel holds: glClearColor and glClearDepth's default. */
export const CLEAR_COLOR: RGB01 = [0.07, 0.085, 0.13];
export const inBox = (i: number, j: number, w: number, h: number) =>
  (i + 0.5) / w > BOX.x0 && (i + 0.5) / w < BOX.x1 && (j + 0.5) / h > BOX.y0 && (j + 0.5) / h < BOX.y1;

// ── The run ──────────────────────────────────────────────────────────────────

export interface Fragment extends Covered {
  vColor: RGB01;
  /** What the fragment shader returned, kept between 0 and 1 as the framebuffer does. */
  color: RGB01;
  /** What the depth buffer had there. */
  stored: number;
  /** Passed the depth test: written into the framebuffer. */
  kept: boolean;
}
export interface Run {
  pos: Fetched[]; col: Fetched[];
  clip: Vec4[];
  /** The polygon left by clipping: empty when nothing is visible. */
  poly: Corner[];
  /** Clipping changed something. */
  cut: boolean;
  width: number; height: number;
  fragments: Fragment[];
  /** Index in `fragments` by pixel j · width + i. */
  at: Map<number, Fragment>;
}

const clamp01 = (x: number) => (x > 0 ? Math.min(1, x) : 0);     // NaN gives 0

export function run(s: Scene): Run {
  const three = [0, 1, 2], pos = three.map((i) => fetchAttr(s.bytes, s.pos, i)), col = three.map((i) => fetchAttr(s.bytes, s.col, i));
  const clip = pos.map((p) => vertexShader(p.v, s.uniforms));
  const poly = clipTriangle(clip), width = s.width, height = heightOf(width);
  const at = new Map<number, Fragment>();
  const fragments = rasterize(poly, width, height).map((f) => {
    const mix = (k: number) => f.w[0] * col[0].v[k] + f.w[1] * col[1].v[k] + f.w[2] * col[2].v[k];
    const vColor: RGB01 = [mix(0), mix(1), mix(2)];
    const [r, g, b] = fragmentShader(s.fragment, vColor, f.j + 0.5, f.depth);
    const stored = inBox(f.i, f.j, width, height) ? s.boxDepth : 1;
    const out: Fragment = { ...f, vColor, color: [clamp01(r), clamp01(g), clamp01(b)], stored, kept: !s.depthTest || f.depth < stored };
    at.set(f.j * width + f.i, out);
    return out;
  });
  return { pos, col, clip, poly, cut: poly.length > 0 && poly.some((c) => !c.share.includes(1)), width, height, fragments, at };
}

/** The colour a pixel ends with. */
export function pixel(r: Run, i: number, j: number): RGB01 {
  const f = r.at.get(j * r.width + i);
  return f?.kept ? f.color : inBox(i, j, r.width, r.height) ? BOX_COLOR : CLEAR_COLOR;
}

// ── Moving a vertex by its drawing ───────────────────────────────────────────

/** Finds the (x, y) that `f` takes to `goal`, starting near `from` (Newton's method); null when it does not get there. */
export function solve(f: (p: Pt) => Pt, goal: Pt, from: Pt): Pt | null {
  const D = 1e-5;
  let p = from;
  for (let n = 0; n < 24; n++) {
    const q = f(p), ex = goal.x - q.x, ey = goal.y - q.y;
    if (Math.hypot(ex, ey) < 1e-7) return p;
    const qx = f({ x: p.x + D, y: p.y }), qy = f({ x: p.x, y: p.y + D });
    const a = (qx.x - q.x) / D, b = (qy.x - q.x) / D, c = (qx.y - q.y) / D, d = (qy.y - q.y) / D, det = a * d - b * c;
    if (!(Math.abs(det) > 1e-9)) return null;
    p = { x: p.x + (d * ex - b * ey) / det, y: p.y + (a * ey - c * ex) / det };
    if (!Number.isFinite(p.x + p.y)) return null;
  }
  return null;
}

/** Writes x and y where the layout reads them for vertex `i`: with a wrong layout that also changes something else. */
export function placeVertex(s: Scene, i: number, p: Pt): Scene {
  const { start } = fetchAttr(s.bytes, s.pos, i);
  return { ...s, bytes: withFloat(withFloat(s.bytes, start, p.x), start + 4, p.y) };
}
