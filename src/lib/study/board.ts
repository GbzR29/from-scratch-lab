// ── Board drawing ────────────────────────────────────────────────────────────
// A sheet is endless, measured in units whatever its size on screen, and opens on its
// first SHEET_W × SHEET_H units, so a drawing made on a phone opens the same on a
// computer. What part of it is in sight: view.ts.

import type { Sheet, Stroke } from "./notebook";

export const SHEET_W = 1200;
export const SHEET_H = 1000;

/** Pen colours after the first one, which is the theme's ink. Readable on both themes. */
export const PEN_COLORS = ["#3f83cf", "#e0602e", "#3f9a63"];

/** Adds a point unless it is within `min` units of the last one. Zoomed in, `min` is
 *  smaller and the points keep one decimal. */
export function addPoint(p: number[], x: number, y: number, min = 3) {
  x = roundPoint(x, min); y = roundPoint(y, min);
  const n = p.length;
  if (n && Math.hypot(x - p[n - 2], y - p[n - 1]) < min) return;
  p.push(x, y);
}

export const roundPoint = (v: number, min = 3) => (min < 2 ? Math.round(v * 10) / 10 : Math.round(v));

function distanceToSegment(x: number, y: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy;
  const t = len2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len2)) : 0;
  return Math.hypot(x - ax - t * dx, y - ay - t * dy);
}

/** Whether an eraser of radius `r` at (x, y) touches the stroke. */
export function touches({ p, w }: Stroke, x: number, y: number, r: number): boolean {
  const reach = r + w / 2;
  if (p.length === 2) return Math.hypot(x - p[0], y - p[1]) <= reach;
  for (let i = 0; i + 3 < p.length; i += 2) {
    if (distanceToSegment(x, y, p[i], p[i + 1], p[i + 2], p[i + 3]) <= reach) return true;
  }
  return false;
}

/** The strokes an eraser of radius `r` leaves when it moves from (x0, y0) to (x1, y1): a fast
 *  gesture has few samples, so the way between them counts too. */
export function eraseAlong(sheet: Sheet, x0: number, y0: number, x1: number, y1: number, r: number): Sheet {
  const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / r));
  let left = sheet;
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
    left = left.filter((s) => !touches(s, x, y, r));
  }
  return left;
}

/** Paints a sheet; the context is already scaled to sheet units. */
export function paint(ctx: CanvasRenderingContext2D, sheet: Sheet, ink: string) {
  ctx.lineCap = ctx.lineJoin = "round";
  for (const { c, w, p } of sheet) {
    ctx.strokeStyle = ctx.fillStyle = PEN_COLORS[c - 1] ?? ink;
    ctx.lineWidth = w;
    ctx.beginPath();
    if (p.length === 2) {
      ctx.arc(p[0], p[1], w / 2, 0, 2 * Math.PI);
      ctx.fill();
      continue;
    }
    // Curves through the midpoints, which rounds the corners between samples
    ctx.moveTo(p[0], p[1]);
    for (let i = 2; i + 3 < p.length; i += 2) {
      ctx.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2);
    }
    ctx.lineTo(p[p.length - 2], p[p.length - 1]);
    ctx.stroke();
  }
}
