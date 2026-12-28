// ── The collision simulators' settings in links ──────────────────────────────
// ?pit=…    ball pit: e restitution · f friction μ · i iterations · p share of the
//           overlap corrected · o bits (1 positional correction, 2 gravity) ·
//           s seed of the balls, so the link opens with the same ones
// ?impact=… head-on collision: a b masses · u w speeds of A and B · e restitution ·
//           o 1 when B is a wall
// ?sat=…    separating axis: ax ay ar centre and rotation of A · bx by br of B ·
//           n sides of B · k the axis picked, from 1 (0 = the figure chooses)
// ?boxes=…  rigid boxes: k scene (0 tower, 1 pyramid, 2 ramp) · i iterations ·
//           f friction μ · e restitution · b bias β · o bits (1 warm starting,
//           2 contacts drawn)
// ?push=…   impulse at a point: x y the point, from the centre · u w the impulse
// These letters are in links people have sent: never rename one; a new setting
// gets a new letter. Ranges match the sliders in the figures.

import { fromLink, packNumbers, unpackNumbers } from "@/components/lesson/kit/linkNumbers";
import type { PitParams } from "./ballPit";
import type { WorldParams } from "./rigid2d";
import type { Poly } from "./sat";

// ── Ball pit ───

export const PIT_LINK = "pit";
export const PIT_START: PitParams = { gravity: 9.8, e: 0.5, mu: 0.3, iterations: 8, correction: true, percent: 0.8, slop: 0.01, restThreshold: 0.5 };
export const PIT_SEED = 3, PIT_SEEDS = 1e6;

export const pitToLink = (p: PitParams, seed: number): string =>
  packNumbers({ e: p.e, f: p.mu, i: p.iterations, p: p.percent, o: +p.correction + 2 * +(p.gravity > 0), s: seed });

export function pitFromLink(text: string): { p: PitParams; seed: number } {
  const n = unpackNumbers(text), d = PIT_START;
  const bits = Math.round(fromLink(n.o, 0, 3, 3));
  return {
    p: {
      ...d,
      e: fromLink(n.e, 0, 1, d.e),
      mu: fromLink(n.f, 0, 1, d.mu),
      iterations: Math.round(fromLink(n.i, 1, 20, d.iterations)),
      percent: fromLink(n.p, 0.1, 1, d.percent),
      correction: (bits & 1) !== 0,
      gravity: (bits & 2) !== 0 ? d.gravity : 0,
    },
    seed: Math.round(fromLink(n.s, 0, PIT_SEEDS, PIT_SEED)),
  };
}

// ── Head-on collision ───

export const IMPACT_LINK = "impact";
export type ImpactSettings = { ma: number; mb: number; ua: number; ub: number; e: number; wall: boolean };
export const IMPACT_START: ImpactSettings = { ma: 1, mb: 1, ua: 3, ub: -1, e: 1, wall: false };

export const impactToLink = (s: ImpactSettings): string =>
  packNumbers({ a: s.ma, b: s.mb, u: s.ua, w: s.ub, e: s.e, o: +s.wall });

export function impactFromLink(text: string): ImpactSettings {
  const n = unpackNumbers(text), d = IMPACT_START;
  return {
    ma: fromLink(n.a, 0.5, 5, d.ma),
    mb: fromLink(n.b, 0.5, 5, d.mb),
    ua: fromLink(n.u, -5, 5, d.ua),
    ub: fromLink(n.w, -5, 5, d.ub),
    e: fromLink(n.e, 0, 1, d.e),
    wall: Math.round(fromLink(n.o, 0, 1, 0)) === 1,
  };
}

// ── Separating axis ───

export const SAT_LINK = "sat";
export const SAT_W = 560, SAT_H = 320, SAT_MARGIN = 20;   // the drawing, and how near its edge a centre may go
export type SatSettings = { A: Poly; B: Poly; pick: number | null };
export const SAT_START: SatSettings = {
  A: { c: { x: 200, y: 150 }, rot: 0.2, sides: 5, r: 70 },
  B: { c: { x: 330, y: 170 }, rot: 0.6, sides: 3, r: 62 },
  pick: null,
};
const B_SIDES = [3, 4, 6];

// Six decimals: whether shapes that barely touch overlap must not change on the way
export const satToLink = ({ A, B, pick }: SatSettings): string =>
  packNumbers({ ax: A.c.x, ay: A.c.y, ar: A.rot, bx: B.c.x, by: B.c.y, br: B.rot, n: B.sides, k: pick === null ? 0 : pick + 1 }, 6);

export function satFromLink(text: string): SatSettings {
  const n = unpackNumbers(text), { A, B } = SAT_START;
  const place = (p: Poly, x: number | undefined, y: number | undefined, rot: number | undefined): Poly => ({
    ...p,
    c: { x: fromLink(x, SAT_MARGIN, SAT_W - SAT_MARGIN, p.c.x), y: fromLink(y, SAT_MARGIN, SAT_H - SAT_MARGIN, p.c.y) },
    rot: fromLink(rot, 0, 2 * Math.PI, p.rot),
  });
  const pick = Math.round(fromLink(n.k, 0, A.sides + 6, 0));
  return {
    A: place(A, n.ax, n.ay, n.ar),
    B: { ...place(B, n.bx, n.by, n.br), sides: B_SIDES.includes(n.n) ? n.n : B.sides },
    pick: pick === 0 ? null : pick - 1,
  };
}

// ── Rigid boxes ───

export const BOXES_LINK = "boxes";
export const BOXES_START: WorldParams = { gravity: 9.8, e: 0.1, mu: 0.6, iterations: 10, warmStart: true, beta: 0.2, slop: 0.005, restThreshold: 1 };
const SCENES = ["tower", "pyramid", "ramp"] as const;
export type Scene = (typeof SCENES)[number];
export type BoxesSettings = { p: WorldParams; scene: Scene; showContacts: boolean };

export const boxesToLink = ({ p, scene, showContacts }: BoxesSettings): string =>
  packNumbers({ k: SCENES.indexOf(scene), i: p.iterations, f: p.mu, e: p.e, b: p.beta, o: +p.warmStart + 2 * +showContacts });

export function boxesFromLink(text: string): BoxesSettings {
  const n = unpackNumbers(text), d = BOXES_START;
  const bits = Math.round(fromLink(n.o, 0, 3, 3));
  return {
    p: {
      ...d,
      iterations: Math.round(fromLink(n.i, 1, 30, d.iterations)),
      mu: fromLink(n.f, 0, 1.2, d.mu),
      e: fromLink(n.e, 0, 0.9, d.e),
      beta: fromLink(n.b, 0, 0.8, d.beta),
      warmStart: (bits & 1) !== 0,
    },
    scene: SCENES[Math.round(fromLink(n.k, 0, 2, 0))],
    showContacts: (bits & 2) !== 0,
  };
}

// ── Impulse at a point ───

export const PUSH_LINK = "push";
export const BOX_HW = 1.2, BOX_HH = 0.6;                  // half extents of the box (m)
const MAX_J = 40;                                         // N·s, more than any drag on screen gives
export type Hit = { r: { x: number; y: number }; J: { x: number; y: number } };
export const PUSH_START: Hit = { r: { x: -0.9, y: 0.5 }, J: { x: 1.6, y: 0.4 } };

export const pushToLink = ({ r, J }: Hit): string => packNumbers({ x: r.x, y: r.y, u: J.x, w: J.y }, 6);

export function pushFromLink(text: string): Hit {
  const n = unpackNumbers(text), d = PUSH_START;
  return {
    r: { x: fromLink(n.x, -BOX_HW, BOX_HW, d.r.x), y: fromLink(n.y, -BOX_HH, BOX_HH, d.r.y) },
    J: { x: fromLink(n.u, -MAX_J, MAX_J, d.J.x), y: fromLink(n.w, -MAX_J, MAX_J, d.J.y) },
  };
}
