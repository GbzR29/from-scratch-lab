// ── The triangle before it is pixels ─────────────────────────────────────────
// The vertices as the layout read them, moved by the vertex shader, divided by w, cut
// by the visible volume. The same numbers as the model (lib/gpu), at any moment between.

import { STILL, vertexShader } from "@/lib/gpu/pipeline";
import type { Pt } from "@/lib/gpu/raster";
import { ball, clamp, CORAL, halo, IVORY, rgba, type RGB } from "../draw";
import { frameAt, lerp, part, toScreen, type Rect, type View } from "./view";

const FAR = 40;                                 // drawn no further than this, in halves of the frame

/** Where a vertex with this aPos is drawn at time t. */
export function shownAt(v: Pick<View, "scene" | "t">, aPos: readonly number[]): Pt {
  const to = v.scene.uniforms, u = part(v.t, 1.15, 1.95);
  const c = vertexShader(aPos, { turn: to.turn * u, scale: lerp(STILL.scale, to.scale, u), move: to.move * u, tilt: to.tilt * u });
  const k = lerp(1, c[3], part(v.t, 2.05, 2.45));
  return { x: c[0] / k, y: c[1] / k };
}
/** All three on the screen, or null for one that cannot be drawn (NaN, behind the camera). */
export function vertices(v: View, frame: Rect): (Pt | null)[] {
  return v.run.pos.map((p, i) => {
    const at = shownAt(v, p.v);
    if (!Number.isFinite(at.x + at.y) || (v.t > 2.05 && v.run.clip[i][3] <= 0)) return null;
    return toScreen(frame, clamp((at.x + FAR) / (2 * FAR)) * 2 * FAR - FAR, clamp((at.y + FAR) / (2 * FAR)) * 2 * FAR - FAR);
  });
}

const path = (c: CanvasRenderingContext2D, points: Pt[]) => {
  c.beginPath();
  points.forEach((p, k) => (k ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
  c.closePath();
};
const colorOf = (rgb: readonly number[]): RGB => [0, 1, 2].map((k) => 40 + 215 * clamp(rgb[k] || 0)) as unknown as RGB;

/** The square of what is visible, −1 to 1 on both axes. */
function drawFrame(v: View, f: Rect) {
  const { c, t } = v, seen = part(t, 0.5, 1) * lerp(1, 0.35, part(t, 3.2, 4)), alive = part(t, 2.3, 2.6) * (1 - part(t, 3, 3.5));
  if (seen <= 0) return;
  c.globalAlpha = seen;
  c.strokeStyle = "#59617d"; c.lineWidth = 1;
  c.strokeRect(f.x, f.y, f.w, f.h);
  c.globalAlpha = seen * 0.5 * (1 - part(t, 3.1, 3.5));
  c.beginPath();
  c.moveTo(f.x + f.w / 2, f.y); c.lineTo(f.x + f.w / 2, f.y + f.h); c.moveTo(f.x, f.y + f.h / 2); c.lineTo(f.x + f.w, f.y + f.h / 2);
  c.stroke();
  if (alive > 0) {
    c.globalAlpha = alive; c.strokeStyle = rgba(CORAL);
    for (const [wide, a] of [[8, 0.12], [4, 0.2], [1.6, 1]]) { c.globalAlpha = alive * a; c.lineWidth = wide; c.strokeRect(f.x, f.y, f.w, f.h); }
  }
  // Numbers on the edges: −1 … 1, then pixels
  if (v.bare) { c.globalAlpha = 1; return; }
  c.font = `13px ${v.font}`; c.fillStyle = "#a5abc2"; c.textBaseline = "alphabetic";
  const say = (a: string, b: string, alpha: number) => {
    if (alpha <= 0) return;
    c.globalAlpha = alpha;
    c.textAlign = "left"; c.fillText(a, f.x, f.y + f.h + 17);
    c.textAlign = "right"; c.fillText(b, f.x + f.w, f.y + f.h + 17);
  };
  say("−1", "x = 1", part(t, 0.7, 1) * (1 - part(t, 3, 3.3)));
  say("0", `${v.run.width} px`, part(t, 3.4, 3.7) * (1 - part(t, 5.6, 6) * 0.4));
  c.globalAlpha = 1;
}

export function drawGeometry(v: View): (Pt | null)[] {
  const { c, t, run } = v, f = frameAt(v), at = vertices(v, f);
  drawFrame(v, f);
  const born = part(t, 0.72, 1), gone = part(t, 5.3, 5.9);
  if (born <= 0) return at;
  const whole = at.every((p) => p !== null), assembled = part(t, 2, 2.35), cutting = part(t, 2.5, 2.95);
  const poly = run.poly.map(({ clip }) => toScreen(f, clip[0] / clip[3], clip[1] / clip[3]));

  if (whole && cutting < 1) {
    path(c, at as Pt[]);
    c.globalAlpha = born * (1 - cutting);
    c.fillStyle = rgba(IVORY, 0.02 + 0.08 * assembled); c.fill();
    c.strokeStyle = rgba(IVORY, lerp(0.22, 0.95, assembled)); c.lineWidth = lerp(1, 1.8, assembled);
    c.setLineDash(assembled < 1 ? [3 + 20 * assembled, 5 * (1 - assembled)] : []);
    c.stroke(); c.setLineDash([]);
  }
  if (whole && cutting > 0 && t < 3.6) {
    // What was cut away: only outside the square
    c.save();
    c.beginPath(); c.rect(0, 0, v.w, v.h); c.rect(f.x, f.y, f.w, f.h); c.clip("evenodd");
    path(c, at as Pt[]);
    c.globalAlpha = cutting * (1 - part(t, 3.1, 3.5));
    c.fillStyle = rgba(CORAL, 0.13); c.fill();
    c.strokeStyle = rgba(CORAL, 0.8); c.lineWidth = 1.4; c.setLineDash([4, 5]); c.stroke();
    c.restore();
  }
  if (cutting > 0 && poly.length) {
    path(c, poly);
    c.globalAlpha = cutting * (1 - gone);
    c.fillStyle = rgba(IVORY, 0.1 * (1 - part(t, 3.2, 3.8))); c.fill();
    c.strokeStyle = rgba(IVORY, lerp(0.95, 0.55, part(t, 3.3, 4))); c.lineWidth = lerp(1.8, 1.2, part(t, 3.3, 4)); c.stroke();
    // The corners that clipping made
    const made = part(t, 2.75, 3) * (1 - part(t, 3.2, 3.5));
    if (made > 0) run.poly.forEach(({ share }, k) => {
      if (share.includes(1)) return;
      c.globalAlpha = made;
      halo(c, poly[k].x, poly[k].y, 20, CORAL, 0.5);
      c.fillStyle = rgba(CORAL); c.beginPath(); c.arc(poly[k].x, poly[k].y, 4.5 * made, 0, 7); c.fill();
    });
  }

  // The vertices, in the colour they were given
  const small = part(t, 3.2, 3.8), r = lerp(Math.min(11, v.w / 46), 5, small) * born;
  at.forEach((p, i) => {
    if (!p) return;
    const color = colorOf(run.col[i].v), faint = 1 - gone * 0.7;
    c.globalAlpha = faint;
    if (small < 1) halo(c, p.x, p.y, r * 4, color, 0.5 * (1 - small));
    ball(c, p.x, p.y, r, color);
    if (v.bare) return;
    c.strokeStyle = rgba(IVORY, 0.8 * faint); c.lineWidth = 1.2;
    c.beginPath(); c.arc(p.x, p.y, r + 3.5, 0, 7); c.stroke();
    if (v.picked.vertex === i && t > 1.4 && t < 3.6) {
      c.strokeStyle = rgba(CORAL); c.lineWidth = 2;
      c.beginPath(); c.arc(p.x, p.y, r + 7, 0, 7); c.stroke();
    }
    c.font = `600 14px ${v.font}`; c.textAlign = p.x > v.w - 50 ? "right" : "left"; c.textBaseline = "middle";
    c.fillStyle = rgba(IVORY); c.globalAlpha = faint * lerp(1, 0.75, small);
    c.fillText(`v${i}`, p.x + (p.x > v.w - 50 ? -1 : 1) * (r + 11), p.y - r - 3);
  });
  c.globalAlpha = 1;
  return at;
}
