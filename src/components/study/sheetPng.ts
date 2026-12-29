// ── A sheet as an image ──────────────────────────────────────────────────────

import { paint } from "@/lib/study/board";
import type { Sheet } from "@/lib/study/notebook";
import { boundsOf } from "@/lib/study/view";
import { download } from "./useStudy";

const MARGIN = 40;
/** Longest side of the image, in pixels: larger canvases fail on phones. */
const MAX_SIDE = 4096;

/** Downloads the drawing, cropped to what was drawn and always on light paper, so it prints well. */
export function savePng(sheet: Sheet, name: string) {
  const b = boundsOf(sheet);
  const out = document.createElement("canvas"), ctx = out.getContext("2d");
  if (!b || !ctx) return;
  const w = b.x1 - b.x0 + 2 * MARGIN, h = b.y1 - b.y0 + 2 * MARGIN;
  const k = Math.min(2, MAX_SIDE / Math.max(w, h));
  out.width = Math.ceil(w * k);
  out.height = Math.ceil(h * k);
  ctx.fillStyle = "#fffefa";
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.setTransform(k, 0, 0, k, (MARGIN - b.x0) * k, (MARGIN - b.y0) * k);
  paint(ctx, sheet, "#191a18");
  out.toBlob((blob) => { if (blob) download(name, blob); }, "image/png");
}
