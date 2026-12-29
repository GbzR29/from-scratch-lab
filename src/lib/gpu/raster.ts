// ── Clipping, viewport and rasterization ─────────────────────────────────────
// y points up everywhere, as in OpenGL: pixel (0, 0) is at the bottom left and its
// centre is (0.5, 0.5).

export interface Pt { x: number; y: number }
export type Vec4 = readonly [number, number, number, number];

/** Twice the signed area of the triangle (a, b, p): positive when p is to the left of a→b. */
export const edge = (a: Pt, b: Pt, p: Pt) => (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);

/** The three edge values of a point, each opposite its vertex, the weights they give, and whether the point is inside. */
export function weigh(v: readonly Pt[], p: Pt) {
  const area = edge(v[0], v[1], v[2]);
  const e = [edge(v[1], v[2], p), edge(v[2], v[0], p), edge(v[0], v[1], p)];
  return { area, e, w: e.map((x) => x / area), inside: area !== 0 && e.every((x) => (area > 0 ? x >= 0 : x <= 0)) };
}

export const toWindow = (p: Pt, w: number, h: number): Pt => ({ x: ((p.x + 1) / 2) * w, y: ((p.y + 1) / 2) * h });

// ── Clipping ─────────────────────────────────────────────────────────────────

/** A corner of the clipped polygon: its clip-space position and how much of each original vertex it has. */
export interface Corner { clip: Vec4; share: readonly [number, number, number] }

/** What must be ≥ 0 inside the visible volume: −w ≤ x, y, z ≤ w. */
const PLANES: ((c: Vec4) => number)[] = [
  (c) => c[3] - c[0], (c) => c[3] + c[0], (c) => c[3] - c[1], (c) => c[3] + c[1], (c) => c[3] - c[2], (c) => c[3] + c[2],
];

/** Sutherland–Hodgman: cuts the triangle by one plane at a time, before the division by w. */
export function clipTriangle(tri: readonly Vec4[]): Corner[] {
  if (tri.some((c) => !c.every(Number.isFinite))) return [];
  let out: Corner[] = tri.map((clip, k) => ({ clip, share: [+(k === 0), +(k === 1), +(k === 2)] }));
  for (const d of PLANES) {
    const next: Corner[] = [];
    out.forEach((a, k) => {
      const b = out[(k + 1) % out.length], da = d(a.clip), db = d(b.clip);
      if (da >= 0) next.push(a);
      if ((da > 0 && db < 0) || (da < 0 && db > 0)) {
        const s = da / (da - db), at = (p: number, q: number) => p + (q - p) * s;
        next.push({
          clip: [at(a.clip[0], b.clip[0]), at(a.clip[1], b.clip[1]), at(a.clip[2], b.clip[2]), at(a.clip[3], b.clip[3])],
          share: [at(a.share[0], b.share[0]), at(a.share[1], b.share[1]), at(a.share[2], b.share[2])],
        });
      }
    });
    out = next;
  }
  return out.length >= 3 && out.every((c) => c.clip[3] > 0) ? out : [];
}

// ── Rasterization ────────────────────────────────────────────────────────────

export interface Covered {
  i: number; j: number;
  /** Weights of the three original vertices, corrected for perspective. They add up to 1. */
  w: [number, number, number];
  /** 0 = near plane, 1 = far plane. */
  depth: number;
}

/** A centre exactly on a side belongs to one triangle only (the top-left rule), so a shared side is not drawn twice. */
const owns = (a: Pt, b: Pt) => b.y < a.y || (b.y === a.y && b.x < a.x);

/** The pixels whose centre is inside the polygon, cut into a fan of triangles as the GPU does. */
export function rasterize(poly: readonly Corner[], w: number, h: number): Covered[] {
  const at = poly.map(({ clip: [x, y, z, k], share }) => ({ ...toWindow({ x: x / k, y: y / k }, w, h), depth: (z / k + 1) / 2, inv: 1 / k, share }));
  const out: Covered[] = [];
  for (let n = 1; n + 1 < at.length; n++) {
    let t = [at[0], at[n], at[n + 1]];
    const area = edge(t[0], t[1], t[2]);
    if (area === 0) continue;
    if (area < 0) t = [t[0], t[2], t[1]];                       // counter-clockwise, so that inside is positive
    const xs = t.map((p) => p.x), ys = t.map((p) => p.y);
    const i1 = Math.min(w - 1, Math.floor(Math.max(...xs))), j1 = Math.min(h - 1, Math.floor(Math.max(...ys)));
    for (let j = Math.max(0, Math.floor(Math.min(...ys))); j <= j1; j++) for (let i = Math.max(0, Math.floor(Math.min(...xs))); i <= i1; i++) {
      const p = { x: i + 0.5, y: j + 0.5 }, e = weigh(t, p).e;
      if (e.some((x, k) => x < 0 || (x === 0 && !owns(t[(k + 1) % 3], t[(k + 2) % 3])))) continue;
      const screen = e.map((x) => x / Math.abs(area)), inv = screen.reduce((s, x, k) => s + x * t[k].inv, 0);
      const share = (v: 0 | 1 | 2) => screen.reduce((s, x, k) => s + x * t[k].inv * t[k].share[v], 0) / inv;
      out.push({ i, j, w: [share(0), share(1), share(2)], depth: screen.reduce((s, x, k) => s + x * t[k].depth, 0) });
    }
  }
  return out;
}
