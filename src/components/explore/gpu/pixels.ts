// ── Pixels ───────────────────────────────────────────────────────────────────
// Rasterization lights the pixels whose centre is inside, the fragment shader gives
// each its colour, and the depth test decides which ones reach the framebuffer.

import { BOX_COLOR, CLEAR_COLOR, inBox, type Fragment, type RGB01, type Run } from "@/lib/gpu/pipeline";
import type { Pt } from "@/lib/gpu/raster";
import { clamp, halo, IVORY, mix, NIGHT, rgba, type RGB } from "../draw";
import { frameAt, lerp, part, type View } from "./view";

const rgb = (c: RGB01): RGB => [c[0] * 255, c[1] * 255, c[2] * 255];
const RAW: RGB = mix(NIGHT, IVORY, 0.62);        // a fragment that has no colour yet

/** What does not change from frame to frame: when each fragment lights up, and its colours written out. */
interface Prepared { f: Fragment; far: number; turn: number; color: RGB; css: string }
const cache = new WeakMap<Run, { list: Prepared[]; mean: RGB }>();
function prepare(run: Run) {
  const known = cache.get(run);
  if (known) return known;
  const n = run.fragments.length || 1;
  const ci = run.fragments.reduce((s, f) => s + f.i, 0) / n, cj = run.fragments.reduce((s, f) => s + f.j, 0) / n;
  const most = run.fragments.reduce((m, f) => Math.max(m, Math.hypot(f.i - ci, f.j - cj)), 1);
  const list = run.fragments.map((f) => {
    const noise = Math.sin(f.i * 12.9898 + f.j * 78.233) * 43758.5453, color = rgb(f.color);
    return { f, far: Math.hypot(f.i - ci, f.j - cj) / most, turn: noise - Math.floor(noise), color, css: rgba(color) };
  });
  const sum = list.reduce((s, p) => [s[0] + p.color[0], s[1] + p.color[1], s[2] + p.color[2]], [0, 0, 0]);
  const made = { list, mean: [sum[0] / n, sum[1] / n, sum[2] / n] as RGB };
  cache.set(run, made);
  return made;
}

export function drawPixels(v: View) {
  const { c, t, run } = v;
  if (t <= 3) return;
  const f = frameAt(v), size = f.w / run.width, full = part(t, 5.65, 6), { list, mean } = prepare(run);
  // A square of the grid, `s` of its full size
  const square = (i: number, j: number, s: number) => {
    const pad = (size * (1 - s)) / 2, x = f.x + i * size, y = f.y + f.h - (j + 1) * size;
    if (full < 1) { c.fillRect(x + pad, y + pad, size - 2 * pad, size - 2 * pad); return; }
    // Whole pixels of the screen, so that no seam shows between two squares
    const l = Math.round(x), top = Math.round(y);
    c.fillRect(l, top, Math.round(x + size) - l, Math.round(y + size) - top);
  };

  if (full > 0) {
    halo(c, f.x + f.w / 2, f.y + f.h / 2, v.h * 0.5, mean, 0.34 * full);
    c.globalAlpha = full; c.fillStyle = rgba(rgb(CLEAR_COLOR)); c.fillRect(f.x, f.y, f.w, f.h);
    c.globalAlpha = 1;
  }
  const lines = part(t, 3, 3.35) * (1 - full) * (size > 12 ? 0.8 : 0.35);
  if (lines > 0) {
    c.globalAlpha = lines; c.strokeStyle = "#343a52"; c.lineWidth = 1;
    c.beginPath();
    for (let i = 1; i < run.width; i++) { c.moveTo(f.x + i * size, f.y); c.lineTo(f.x + i * size, f.y + f.h); }
    for (let j = 1; j < run.height; j++) { c.moveTo(f.x, f.y + j * size); c.lineTo(f.x + f.w, f.y + j * size); }
    c.stroke(); c.globalAlpha = 1;
  }

  // The box that was already there
  const box = part(t, 5, 5.25);
  if (box > 0) {
    c.globalAlpha = box; c.fillStyle = rgba(rgb(BOX_COLOR));
    for (let j = 0; j < run.height; j++) for (let i = 0; i < run.width; i++) if (inBox(i, j, run.width, run.height)) square(i, j, lerp(0.92, 1, full));
    c.globalAlpha = 1;
  }

  for (const { f: q, far, turn, color, css } of list) {
    const lit = part(t, 3.3 + far * 0.35, 3.55 + far * 0.35);
    if (lit <= 0) continue;
    const shaded = clamp((t - 4.05 - turn * 0.6) / 0.22), out = q.kept ? 0 : part(t, 5.3 + turn * 0.15, 5.6 + turn * 0.15);
    if (out >= 1) continue;
    c.globalAlpha = lit * (1 - out);
    c.fillStyle = shaded >= 1 ? css : rgba(mix(RAW, color, shaded));
    square(q.i, q.j, (0.86 + 0.14 * full) * lit * (1 - 0.7 * out) * (1 + 0.3 * Math.sin(Math.PI * shaded)));
  }
  c.globalAlpha = 1;

  // The point that is tested is the centre
  const dots = part(t, 3.1, 3.4) * (1 - part(t, 4.1, 4.6));
  if (dots > 0 && size > 11) {
    c.globalAlpha = dots * 0.8; c.fillStyle = "#7f88a8";
    for (let j = 0; j < run.height; j++) for (let i = 0; i < run.width; i++) c.fillRect(f.x + (i + 0.5) * size - 1, f.y + f.h - (j + 0.5) * size - 1, 2, 2);
    c.globalAlpha = 1;
  }
}

/** The chosen pixel, and how much of each vertex it takes. */
export function drawPicked(v: View, at: (Pt | null)[]) {
  const { c, t, run, picked: { pixel: { i, j } } } = v, seen = part(t, 3.6, 3.95);
  if (v.bare || seen <= 0) return;
  const f = frameAt(v), size = f.w / run.width, x = f.x + (i + 0.5) * size, y = f.y + f.h - (j + 0.5) * size, hit = run.at.get(j * run.width + i);
  const ties = seen * (1 - part(t, 5.1, 5.5));
  if (hit && ties > 0) at.forEach((p, k) => {
    if (!p) return;
    c.globalAlpha = ties * 0.9;
    c.strokeStyle = rgba(IVORY, 0.25 + 0.7 * hit.w[k]); c.lineWidth = 0.8 + 5 * hit.w[k];
    c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(x, y); c.stroke();
  });
  c.globalAlpha = seen;
  const s = Math.max(size, 9) + 4;
  c.lineWidth = 4; c.strokeStyle = rgba(NIGHT); c.strokeRect(x - s / 2, y - s / 2, s, s);
  c.lineWidth = 2; c.strokeStyle = rgba(IVORY); c.strokeRect(x - s / 2, y - s / 2, s, s);
  c.globalAlpha = 1;
}
