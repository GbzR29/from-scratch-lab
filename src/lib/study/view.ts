// ── Board view ───────────────────────────────────────────────────────────────
// The part of an endless sheet that the canvas shows. (x, y) is the sheet point at the
// canvas' top left corner and k the pixels per sheet unit: pixel = (unit − x) · k.

import { SHEET_H, SHEET_W } from "./board";
import type { Sheet } from "./notebook";

export interface View { x: number; y: number; k: number }
export interface Box { x0: number; y0: number; x1: number; y1: number }

export const MIN_ZOOM = 0.1;
export const MAX_ZOOM = 8;

/** The box around every stroke, or null on a blank sheet. */
export function boundsOf(sheet: Sheet): Box | null {
  const b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (const { p, w } of sheet) {
    for (let i = 0; i < p.length; i += 2) {
      b.x0 = Math.min(b.x0, p[i] - w / 2);
      b.x1 = Math.max(b.x1, p[i] + w / 2);
      b.y0 = Math.min(b.y0, p[i + 1] - w / 2);
      b.y1 = Math.max(b.y1, p[i + 1] + w / 2);
    }
  }
  return b.x0 <= b.x1 ? b : null;
}

/** Shows the whole starting area (SHEET_W × SHEET_H) and everything drawn outside it, centred. */
export function fitView(w: number, h: number, sheet: Sheet): View {
  const b = boundsOf(sheet);
  const x0 = Math.min(0, b?.x0 ?? 0), x1 = Math.max(SHEET_W, b?.x1 ?? 0);
  const y0 = Math.min(0, b?.y0 ?? 0), y1 = Math.max(SHEET_H, b?.y1 ?? 0);
  const k = Math.max(MIN_ZOOM, Math.min(1, w / (x1 - x0), h / (y1 - y0)));
  return { x: (x0 + x1 - w / k) / 2, y: (y0 + y1 - h / k) / 2, k };
}

/** Zooms by `factor`, keeping the sheet point under pixel (px, py) in place. */
export function zoomAt(v: View, px: number, py: number, factor: number): View {
  const k = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, v.k * factor));
  return { x: v.x + px / v.k - px / k, y: v.y + py / v.k - py / k, k };
}

/** Moves the paper by (dx, dy) pixels. */
export const panBy = (v: View, dx: number, dy: number): View => ({ ...v, x: v.x - dx / v.k, y: v.y - dy / v.k });

/** Pixels between the paper's dots: 50 units, doubled or halved so they stay readable at any zoom. */
export function dotGap(k: number): number {
  let gap = 50 * k;
  while (gap < 16) gap *= 2;
  while (gap >= 32) gap /= 2;
  return gap;
}
