// ── The physics simulators' settings in links ────────────────────────────────
// ?projectile=… d angle (°) · v speed · h height · g planet (0 Earth, 1 Moon,
//   2 Mars) · o what is on, as bits (1 shadows, 2 velocity components, 4 drag)
// ?circular=… k scene (0 ball on a string, 1 car on a curve) · r radius, v speed,
//   m mass of the ball · c curve radius, s car speed (m/s), f grip μ
// ?pendulum=… d release angle (°)
// These letters are in links people have sent: never rename one; a new setting
// gets a new letter. Ranges match the sliders in the figures.

import { fromLink, packNumbers, unpackNumbers } from "@/components/lesson/kit/linkNumbers";

export const PROJECTILE_LINK = "projectile";
export const PLANET_IDS = ["earth", "moon", "mars"] as const;
export type Planet = (typeof PLANET_IDS)[number];
export type ProjectileSettings = { deg: number; v0: number; h: number; planet: Planet; shadows: boolean; comps: boolean; drag: boolean };
export const PROJECTILE_START: ProjectileSettings = { deg: 45, v0: 20, h: 0, planet: "earth", shadows: true, comps: true, drag: false };

export const projectileToLink = (p: ProjectileSettings): string =>
  packNumbers({ d: p.deg, v: p.v0, h: p.h, g: PLANET_IDS.indexOf(p.planet), o: +p.shadows + 2 * +p.comps + 4 * +p.drag });

export function projectileFromLink(text: string): ProjectileSettings {
  const n = unpackNumbers(text), s = PROJECTILE_START;
  const bits = Math.round(fromLink(n.o, 0, 7, 3));
  return {
    deg: fromLink(n.d, 0, 90, s.deg),
    v0: fromLink(n.v, 5, 30, s.v0),
    h: fromLink(n.h, 0, 20, s.h),
    planet: PLANET_IDS[Math.round(fromLink(n.g, 0, 2, 0))],
    shadows: (bits & 1) !== 0,
    comps: (bits & 2) !== 0,
    drag: (bits & 4) !== 0,
  };
}

export const CIRCULAR_LINK = "circular";
export type CircularSettings = { mode: "string" | "curve"; r: number; v: number; m: number; R: number; vc: number; mu: number };
export const CIRCULAR_START: CircularSettings = { mode: "string", r: 1.2, v: 4, m: 0.3, R: 50, vc: 15, mu: 0.7 };

export const circularToLink = (c: CircularSettings): string =>
  packNumbers({ k: c.mode === "curve" ? 1 : 0, r: c.r, v: c.v, m: c.m, c: c.R, s: c.vc, f: c.mu });

export function circularFromLink(text: string): CircularSettings {
  const n = unpackNumbers(text), s = CIRCULAR_START;
  return {
    mode: Math.round(fromLink(n.k, 0, 1, 0)) === 1 ? "curve" : "string",
    r: fromLink(n.r, 0.5, 1.8, s.r),
    v: fromLink(n.v, 1, 8, s.v),
    m: fromLink(n.m, 0.1, 1, s.m),
    R: fromLink(n.c, 20, 120, s.R),
    vc: fromLink(n.s, 5, 40, s.vc),
    mu: fromLink(n.f, 0.1, 1, s.mu),
  };
}

export const PENDULUM_LINK = "pendulum";
export const PENDULUM_START = 20;
export const pendulumToLink = (deg: number): string => packNumbers({ d: deg });
export const pendulumFromLink = (text: string): number => fromLink(unpackNumbers(text).d, 5, 175, PENDULUM_START);
