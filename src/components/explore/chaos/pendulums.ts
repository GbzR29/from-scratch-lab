// ── Drawing the pendulums ────────────────────────────────────────────────────
// Everything here is a function of the recording and an instant. Trails are redrawn
// from the recording every frame, so they fade smoothly and also exist back in time.
// Colours add up, as light does: while the pendulums coincide their sum is white, and
// each one's own colour shows when they part.

import { RATE, type Recording } from "@/lib/explore/recording";
import { clamp, CORAL, halo, IVORY, MINT, mix, rgba, sphere, VIOLET, type RGB } from "../draw";

export interface Place { cx: number; cy: number; /** px per metre */ L: number }

/** How long a trail lasts, s. */
const LIFE = 4.6, LIFE_CROWD = 1.1;
const BAND = 8;                                 // samples drawn with one brightness
const GROUPS = 24;                              // shades a crowd is drawn in
/** A long exposure is brighter where the tip lingers: full light below this speed, m/s. */
const LINGER = 2.2;

const shade = (f: number): RGB => (f < 0.5 ? mix(CORAL, VIOLET, f * 2) : mix(VIOLET, MINT, f * 2 - 1));
const SHADES = Array.from({ length: GROUPS }, (_, g) => shade(g / (GROUPS - 1)));

// ── The dial ─────────────────────────────────────────────────────────────────

export function drawDial(c: CanvasRenderingContext2D, { cx, cy, L }: Place) {
  const R = 2 * L;
  c.lineWidth = 1;
  c.strokeStyle = "rgba(110,138,178,0.36)";
  c.beginPath(); c.arc(cx, cy, R, 0, 7); c.stroke();
  c.beginPath(); c.arc(cx, cy, L, 0, 7); c.stroke();
  c.setLineDash([3, 7]);
  c.beginPath(); c.moveTo(cx - R, cy); c.lineTo(cx + R, cy); c.moveTo(cx, cy - R); c.lineTo(cx, cy + R); c.stroke();
  c.setLineDash([]);
  for (const every of [3, 15]) {                // degrees
    c.strokeStyle = every === 15 ? "rgba(170,194,226,0.6)" : "rgba(110,138,178,0.4)";
    c.beginPath();
    for (let d = 0; d < 360; d += every) {
      const s = Math.sin((d * Math.PI) / 180), k = Math.cos((d * Math.PI) / 180), to = R + (every === 15 ? 8 : 4);
      c.moveTo(cx + s * (R + 1), cy + k * (R + 1)); c.lineTo(cx + s * to, cy + k * to);
    }
    c.stroke();
  }
}

// ── Trails ───────────────────────────────────────────────────────────────────

/** Adds to the path the way of pendulum i's tip from sample a to b, and on to `now` if b is the last one. */
function way(c: CanvasRenderingContext2D, rec: Recording, p: Place, i: number, a: number, b: number, step: number, now: Float32Array | null) {
  for (let k = a; ; k = Math.min(b, k + step)) {
    const s = rec.block(k), j = rec.start(k) + i * 2;
    const x = p.cx + p.L * (Math.sin(s[j]) + Math.sin(s[j + 1])), y = p.cy + p.L * (Math.cos(s[j]) + Math.cos(s[j + 1]));
    if (k === a) c.moveTo(x, y); else c.lineTo(x, y);
    if (k >= b) break;
  }
  if (now) c.lineTo(p.cx + p.L * (Math.sin(now[i * 2]) + Math.sin(now[i * 2 + 1])), p.cy + p.L * (Math.cos(now[i * 2]) + Math.cos(now[i * 2 + 1])));
}

const tip = (rec: Recording, i: number, k: number) => {
  const s = rec.block(k), j = rec.start(k) + i * 2;
  return [Math.sin(s[j]) + Math.sin(s[j + 1]), Math.cos(s[j]) + Math.cos(s[j + 1])];
};

/** Calls back with each band of the trail at `t`: its samples and its light, 0 (gone) … 1 (now). Bands keep their samples, so nothing flickers. */
function bands(t: number, life: number, each: (a: number, b: number, light: number, last: boolean) => void) {
  const end = Math.floor(t * RATE + 1e-9);
  for (let a = Math.max(0, Math.floor(((t - life) * RATE) / BAND) * BAND); a <= end; a += BAND) {
    const b = Math.min(end, a + BAND), light = clamp(1 - (t - (a + BAND / 2) / RATE) / life);
    each(a, b, light, end - a <= BAND);
    if (end - a <= BAND) break;
  }
}

export function drawTrails(c: CanvasRenderingContext2D, rec: Recording, t: number, now: Float32Array, p: Place, quality: number) {
  c.globalCompositeOperation = "lighter";
  const crowd = rec.count > 2, thin = clamp(p.L / 170);
  if (crowd) {
    const step = quality < 0.7 ? 4 : 2;
    c.lineWidth = 1;
    bands(t, LIFE_CROWD, (a, b, light, last) => {
      for (let g = 0; g < GROUPS; g++) {
        c.strokeStyle = rgba(SHADES[g], 0.62 * light * light);
        c.beginPath();
        for (let i = Math.ceil((g * rec.count) / GROUPS); i < ((g + 1) * rec.count) / GROUPS; i++) way(c, rec, p, i, a, b, step, last ? now : null);
        c.stroke();
      }
    });
  } else {
    [CORAL, MINT].forEach((color, i) => {
      bands(t, LIFE, (a, b, light, last) => {
        const [x0, y0] = tip(rec, i, a), [x1, y1] = tip(rec, i, b);
        const speed = b > a ? (Math.hypot(x1 - x0, y1 - y0) * RATE) / (b - a) : 0;
        const shine = light * (0.6 + 0.4 * Math.min(1, LINGER / Math.max(speed, 0.01)));
        c.beginPath();
        way(c, rec, p, i, a, b, 1, last ? now : null);
        if (quality > 0.6) { c.strokeStyle = rgba(color, 0.06 * shine); c.lineWidth = 15 * thin; c.stroke(); }
        c.strokeStyle = rgba(color, 0.18 * shine); c.lineWidth = 6 * thin; c.stroke();
        c.strokeStyle = rgba(color, 0.08 + 0.85 * shine); c.lineWidth = (0.8 + 1.5 * light) * Math.max(0.6, thin); c.stroke();
      });
      // A bead every tenth of a second: far apart = fast
      for (let k = Math.floor(t * 10) * 10; k > Math.max(0, (t - LIFE) * RATE); k -= 10) {
        const [x, y] = tip(rec, i, k);
        c.fillStyle = rgba(color, 0.75 * (1 - (t - k / RATE) / LIFE));
        c.beginPath(); c.arc(p.cx + p.L * x, p.cy + p.L * y, 1.8 * Math.max(0.55, thin), 0, 7); c.fill();
      }
    });
  }
  c.globalCompositeOperation = "source-over";
}

// ── Arms ─────────────────────────────────────────────────────────────────────

const joints = (now: Float32Array, i: number, { cx, cy, L }: Place) => {
  const mx = cx + L * Math.sin(now[i * 2]), my = cy + L * Math.cos(now[i * 2]);
  return [mx, my, mx + L * Math.sin(now[i * 2 + 1]), my + L * Math.cos(now[i * 2 + 1])];
};

function drawPair(c: CanvasRenderingContext2D, now: Float32Array, p: Place) {
  const k = clamp(p.L / 175) * 0.6 + 0.4;
  const [, , ax, ay] = joints(now, 0, p), [, , bx, by] = joints(now, 1, p);
  const apart = clamp((Math.hypot(ax - bx, ay - by) - 1) / 16);          // px: ivory while they coincide
  [CORAL, MINT].forEach((own, i) => {
    if (i && !apart) return;
    const color = mix(IVORY, own, apart), [mx, my, ex, ey] = joints(now, i, p);
    c.beginPath(); c.moveTo(p.cx, p.cy); c.lineTo(mx, my); c.lineTo(ex, ey);
    c.strokeStyle = "rgba(8,11,18,0.9)"; c.lineWidth = 7 * k; c.stroke();
    c.strokeStyle = rgba(color); c.lineWidth = 3.6 * k; c.stroke();
    c.strokeStyle = "rgba(255,254,229,0.6)"; c.lineWidth = 1 * k; c.stroke();
    sphere(c, mx, my, 8 * k, color);
    sphere(c, ex, ey, 14 * k, color);
  });
}

function drawCrowd(c: CanvasRenderingContext2D, now: Float32Array, p: Place) {
  const count = now.length / 2;
  c.globalCompositeOperation = "lighter";
  c.lineWidth = 1;
  for (let g = 0; g < GROUPS; g++) {
    const from = Math.ceil((g * count) / GROUPS), to = ((g + 1) * count) / GROUPS;
    c.strokeStyle = rgba(SHADES[g], 0.3);
    c.fillStyle = rgba(SHADES[g], 0.9);
    c.beginPath();
    for (let i = from; i < to; i++) { const [mx, my, ex, ey] = joints(now, i, p); c.moveTo(p.cx, p.cy); c.lineTo(mx, my); c.lineTo(ex, ey); }
    c.stroke();
    c.beginPath();
    for (let i = from; i < to; i++) {
      const [mx, my, ex, ey] = joints(now, i, p);
      c.moveTo(mx + 1.6, my); c.arc(mx, my, 1.6, 0, 7);
      c.moveTo(ex + 3, ey); c.arc(ex, ey, 3, 0, 7);
    }
    c.fill();
  }
  c.globalCompositeOperation = "source-over";
}

export function drawArms(c: CanvasRenderingContext2D, now: Float32Array, p: Place) {
  if (now.length > 4) drawCrowd(c, now, p); else drawPair(c, now, p);
  const r = Math.max(4, Math.min(7, p.L / 26));
  c.fillStyle = "#111620"; c.strokeStyle = "#abb7ce"; c.lineWidth = 1.4;
  c.beginPath(); c.arc(p.cx, p.cy, r, 0, 7); c.fill(); c.stroke();
  c.fillStyle = "#eee";
  c.beginPath(); c.arc(p.cx, p.cy, r * 0.4, 0, 7); c.fill();
}

/** Two rings that open between the tips at the instant they part; `since` in s. */
export function drawParting(c: CanvasRenderingContext2D, now: Float32Array, p: Place, since: number) {
  if (since < 0 || since > 1.1 || now.length > 4) return;
  const [, , ax, ay] = joints(now, 0, p), [, , bx, by] = joints(now, 1, p), x = (ax + bx) / 2, y = (ay + by) / 2;
  const u = since / 1.1, left = (1 - u) ** 2;
  halo(c, x, y, p.L * 0.9, IVORY, 0.35 * left);
  c.lineWidth = 1.5;
  for (const k of [1, 0.55]) {
    c.strokeStyle = rgba(IVORY, 0.7 * left * k);
    c.beginPath(); c.arc(x, y, p.L * (0.12 + 0.95 * k * (1 - (1 - u) ** 3)), 0, 7); c.stroke();
  }
}
