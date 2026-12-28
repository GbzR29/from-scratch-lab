// ── Separating axis geometry (no drawing) ─────────────────────────────────────

import type { Pt } from "@/components/lesson/kit/figure";

export type Poly = { c: Pt; rot: number; sides: number; r: number };

/** The corners of a regular polygon. */
export function verts(p: Poly): Pt[] {
  return Array.from({ length: p.sides }, (_, i) => {
    const a = p.rot + (i / p.sides) * Math.PI * 2;
    return { x: p.c.x + Math.cos(a) * p.r, y: p.c.y + Math.sin(a) * p.r };
  });
}
/** The unit normal of each edge. */
export function normals(vs: Pt[]): Pt[] {
  return vs.map((v, i) => {
    const w = vs[(i + 1) % vs.length], ex = w.x - v.x, ey = w.y - v.y, l = Math.hypot(ex, ey) || 1;
    return { x: ey / l, y: -ex / l };          // perpendicular to the edge
  });
}

export type Axis = { n: Pt; from: "A" | "B"; edge: number };

/** The axes to test: every edge normal of A, then of B, parallel duplicates removed. */
export function candidateAxes(va: Pt[], vb: Pt[]): Axis[] {
  const axes: Axis[] = [];
  const add = (ns: Pt[], from: "A" | "B") => ns.forEach((n, edge) => {
    if (!axes.some(a => Math.abs(a.n.x * n.y - a.n.y * n.x) < 1e-6)) axes.push({ n, from, edge });
  });
  add(normals(va), "A");
  add(normals(vb), "B");
  return axes;
}
