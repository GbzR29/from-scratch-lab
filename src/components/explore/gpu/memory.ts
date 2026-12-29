// ── The buffer ───────────────────────────────────────────────────────────────
// 72 bytes with no meaning of their own; the layout joins them four by four into floats,
// colours what each attribute reads and sends it to the vertices.

import type { Fetched } from "@/lib/gpu/vertexFetch";
import { readFloat } from "@/lib/gpu/vertexFetch";
import { clamp, CORAL, ease, halo, IVORY, MINT, mix, rgba, VIOLET, type RGB } from "../draw";
import { lerp, part, type View } from "./view";

const IDLE: RGB = [112, 122, 152];

/** The size and place of the cells at this moment. The layout puts one vertex on each line (24 bytes),
 *  so on a narrow screen, where the bytes start on shorter lines, they move there. */
function grid({ w, h, t }: Pick<View, "w" | "h" | "t">, bytes: number) {
  const make = (cols: number, room: number, middle: number) => {
    const rows = Math.ceil(bytes / cols), cell = Math.min((w * 0.94) / cols, 46), row = Math.min(Math.max(cell * 1.95, 44), room / rows), high = Math.min(cell * 1.5, row * 0.575);
    return { cols, cell, row, high, x: (w - cols * cell) / 2, y: middle - (rows * row) / 2 + row * 0.3 };
  };
  const a = make(w > h * 1.25 ? 24 : 12, h * 0.86, h * 0.5), b = make(24, h * 0.44, h * 0.27), u = part(t, 0, 0.8);
  const up = part(t, 1, 1.7) * h * 0.2;
  return {
    first: a.cols, cell: lerp(a.cell, b.cell, u), row: lerp(a.row, b.row, u), high: lerp(a.high, b.high, u),
    place(byte: number) {
      const at = (g: typeof a) => ({ x: g.x + (byte % g.cols) * g.cell, y: g.y + Math.floor(byte / g.cols) * g.row }), p = at(a), q = at(b);
      return { x: lerp(p.x, q.x, u), y: lerp(p.y, q.y, u) - up };
    },
  };
}

/** The float under a point, or null. */
export function floatAt(v: Pick<View, "w" | "h" | "t">, bytes: number, x: number, y: number) {
  const g = grid(v, bytes);
  for (let k = 0; k * 4 < bytes; k++) {
    const p = g.place(k * 4);
    if (x >= p.x && x < p.x + 4 * g.cell && y >= p.y - g.high * 0.3 && y < p.y + g.high * 1.3) return k;
  }
  return null;
}

function box(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
}

/** What each attribute reads, vertex by vertex. */
const reads = ({ run }: View): { from: Fetched; vertex: number; name: string; color: RGB; size: number }[] => [
  ...run.pos.map((from, vertex) => ({ from, vertex, name: "aPos", color: MINT, size: 3 })),
  ...run.col.map((from, vertex) => ({ from, vertex, name: "aColor", color: VIOLET, size: 3 })),
];

export function drawMemory(v: View) {
  const { c, scene, t } = v, seen = 1 - part(t, 1, 1.5);
  if (seen <= 0) return;
  const { bytes } = scene, g = grid(v, bytes.length), joined = part(t, 0.1, 0.6), told = part(t, 0.3, 0.8);
  const all = reads(v);
  c.textAlign = "center"; c.textBaseline = "middle";

  for (let k = 0; k * 4 < bytes.length; k++) {
    const by = all.filter((r) => k * 4 >= r.from.start && k * 4 < r.from.start + r.size * 4);
    const tint = by.length ? by.slice(1).reduce<RGB>((m, r) => mix(m, r.color, 0.5), by[0].color) : IDLE;
    const color = mix(IDLE, tint, told), on = by.length ? 1 : lerp(1, 0.45, told);
    const { x, y } = g.place(k * 4), pad = g.cell * 0.05, chosen = !v.bare && v.picked.float === k;
    // One by one, then as a float
    c.globalAlpha = seen * on * (1 - joined);
    if (joined < 1) for (let b = 0; b < 4; b++) {
      box(c, x + b * g.cell + pad, y, g.cell - 2 * pad, g.high, g.cell * 0.16);
      c.fillStyle = rgba(color, 0.17); c.fill();
      c.fillStyle = rgba(mix(IVORY, IDLE, bytes[k * 4 + b] ? 0 : 0.7));
      c.font = `${Math.min(g.cell * 0.52, g.high * 0.42)}px ${v.font}`;
      c.fillText(bytes[k * 4 + b].toString(16).toUpperCase().padStart(2, "0"), x + (b + 0.5) * g.cell, y + g.high * 0.53);
    }
    c.globalAlpha = seen * on * joined;
    if (joined > 0) {
      box(c, x + pad, y, 4 * g.cell - 2 * pad, g.high, g.cell * 0.2);
      const shade = c.createLinearGradient(0, y, 0, y + g.high);
      shade.addColorStop(0, rgba(color, 0.36)); shade.addColorStop(1, rgba(color, 0.16));
      c.fillStyle = shade; c.fill();
      c.fillStyle = rgba(IVORY);
      c.font = `${Math.min(g.cell, g.high * 0.5)}px ${v.font}`;
      c.fillText(v.number(readFloat(bytes, k * 4)), x + 2 * g.cell, y + g.high * 0.53, 3.8 * g.cell);
    }
    if (chosen) {
      c.globalAlpha = seen;
      box(c, x + 1, y - 2, 4 * g.cell - 2, g.high + 4, g.cell * 0.22);
      c.strokeStyle = rgba(CORAL); c.lineWidth = 2; c.stroke();
    }
  }

  // Addresses, then who reads from here
  const small = Math.max(9, Math.min(13, g.row * 0.2)), above = small * 0.8;
  c.font = `${small}px ${v.font}`; c.textAlign = "left";
  c.globalAlpha = seen * (1 - part(t, 0, 0.25)); c.fillStyle = rgba(IDLE);
  for (let b = 0; b < bytes.length; b += g.first) { const p = g.place(b); c.fillText(String(b), p.x + g.cell * 0.05, p.y - above); }
  const tags = new Map<number, typeof all>();
  for (const r of all) if (r.from.start < bytes.length) tags.set(r.from.start, [...(tags.get(r.from.start) ?? []), r]);
  c.globalAlpha = seen * part(t, 0.55, 0.85);
  for (const [start, list] of tags) {
    const p = g.place(start);
    let x = p.x + g.cell * 0.05;
    for (const r of list) {
      const words = `v${r.vertex} ${r.name}`;
      c.fillStyle = rgba(r.color); c.fillText(words, x, p.y - above);
      x += c.measureText(`${words}  `).width;
    }
  }
  if (all.some((r) => r.from.oob)) {
    const p = g.place(bytes.length - 1);
    c.strokeStyle = rgba(CORAL); c.lineWidth = 2; c.setLineDash([4, 4]);
    c.beginPath(); c.moveTo(p.x + g.cell, p.y - 5); c.lineTo(p.x + g.cell, p.y + g.high + 5); c.stroke();
    c.setLineDash([]);
  }
  c.globalAlpha = 1;
}

/** What was read, on its way to the vertices at `to`. */
export function drawReads(v: View, to: { x: number; y: number }[]) {
  const { c, t } = v;
  if (t <= 0.4 || t >= 1) return;
  const g = grid(v, v.scene.bytes.length);
  for (const r of reads(v)) {
    const goal = to[r.vertex];
    if (r.from.oob || !goal) continue;
    for (let k = 0; k < r.size; k++) for (let tail = 0; tail < 7; tail++) {
      const u = clamp((t - 0.42 - r.vertex * 0.05 - k * 0.025 - (r.color === VIOLET ? 0.09 : 0) - tail * 0.007) / 0.3);
      if (u <= 0 || u >= 1) continue;
      const from = g.place(r.from.start + k * 4), e = ease(u), x0 = from.x + 2 * g.cell, y0 = from.y + g.high;
      const x = lerp(x0, goal.x, e * e), y = lerp(y0, goal.y, e), a = Math.sin(Math.PI * u) * (1 - tail / 7);
      if (!tail) halo(c, x, y, 16, r.color, 0.6 * a);
      c.globalAlpha = a; c.fillStyle = rgba(mix(r.color, IVORY, 0.4));
      c.beginPath(); c.arc(x, y, 3 - tail * 0.3, 0, 7); c.fill();
      c.globalAlpha = 1;
    }
  }
}
