// ── What the scenes of the GPU stage share ───────────────────────────────────
// Time here is `t`, the place in the pipeline: 0 memory, 1 layout, 2 vertex shader,
// 3 clipping, 4 rasterization, 5 fragment shader, 6 framebuffer, and everything between.

import type { Run, Scene } from "@/lib/gpu/pipeline";
import { clamp, ease } from "../draw";

export interface Rect { x: number; y: number; w: number; h: number }
export interface Picked { float: number; vertex: number; pixel: { i: number; j: number } }
export interface View {
  c: CanvasRenderingContext2D;
  w: number; h: number;
  /** Monospaced font family. */
  font: string;
  scene: Scene; run: Run; picked: Picked;
  t: number;
  /** A number as the page's language writes it. */
  number: (x: number) => string;
  /** Without the marks of what is picked: a preview. */
  bare: boolean;
}

/** How much of the way from t = `a` to t = `b` is done, smooth at both ends. */
export const part = (t: number, a: number, b: number) => ease(clamp((t - a) / (b - a)));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

/** Where the visible square (−1 … 1) is drawn: small under the memory, then in the middle. */
export function frameAt({ w, h, t }: Pick<View, "w" | "h" | "t">): Rect {
  const make = (room: number, middle: number): Rect => {
    const fw = Math.min(w * 0.76, room * 1.6), fh = fw / 1.6;
    return { x: (w - fw) / 2, y: middle - fh / 2, w: fw, h: fh };
  };
  const a = make(h * 0.36, h * 0.74), b = make(h * 0.76, h * 0.49), u = part(t, 1.05, 1.8);
  return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), w: lerp(a.w, b.w, u), h: lerp(a.h, b.h, u) };
}
export const toScreen = (f: Rect, x: number, y: number) => ({ x: f.x + ((x + 1) / 2) * f.w, y: f.y + ((1 - y) / 2) * f.h });
export const fromScreen = (f: Rect, x: number, y: number) => ({ x: ((x - f.x) / f.w) * 2 - 1, y: 1 - ((y - f.y) / f.h) * 2 });
