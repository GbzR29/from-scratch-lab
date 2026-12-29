// ── Falling into a black hole: the numbers ───────────────────────────────────
// Lengths in Schwarzschild radii r_s, speeds in c, times in seconds. The faller was
// dropped at rest from very far away, so it passes r at v = √(r_s/r) for somebody
// hovering there, and its own watch needs (2/3)·(r_s/c)·(r/r_s)^(3/2) to reach the
// centre. The black hole has the mass of Sagittarius A*, which makes the last minute
// of the fall start just outside the horizon.

import type { UrlLang } from "@/lib/tracks/urls";

/** Mass, in Suns. */
export const MASS = 4.3e6;
const C = 299792458, GM_SUN = 1.32712e20;
/** r_s/c = 2GM/c³: what light needs to cover one Schwarzschild radius, s. */
export const RS_TIME = (2 * GM_SUN * MASS) / C ** 3;
/** From the horizon to the centre on the faller's watch, s. */
export const INSIDE = (2 / 3) * RS_TIME;
/** The whole fall, s, and what the watch shows at the horizon. */
export const FALL = 60;
export const CROSSING = FALL - INSIDE;

/** Where the faller is when the watch shows t. */
export const radiusAt = (t: number) => ((FALL - t) / INSIDE) ** (2 / 3);
export const speedAt = (r: number) => Math.sqrt(1 / r);
/** Frequency of the faller's light for somebody far behind, against the emitted one. */
export const redshiftAt = (r: number) => Math.max(0, 1 - speedAt(r));

// ── Seen from far away ───────────────────────────────────────────────────────
// Light sent outwards climbs at c − v, so a second of the watch arrives stretched to
// 1/(1 − v) seconds. With s = √(r/r_s) that adds up to the logarithm below, which
// has no end as s → 1.

const climb = (s: number) => 2 * RS_TIME * (s ** 3 / 3 + s ** 2 / 2 + s + Math.log(s - 1));
const START = climb(Math.sqrt(radiusAt(0)));

/** When the friend sees the watch show t, counted from when they saw it start, s. */
export const seenAt = (t: number) => (t >= CROSSING ? Infinity : START - climb(Math.sqrt(radiusAt(t))));

/** What the friend reads on the watch `seen` seconds after seeing it start. */
export function watchAt(seen: number): number {
  let low = 0, high = CROSSING;
  for (let i = 0; i < 60; i++) {
    const mid = (low + high) / 2;
    if (seenAt(mid) < seen) low = mid; else high = mid;
  }
  return low;
}

/** Stretching between two points `length` metres apart along the fall, m/s²: c²·r_s·ℓ/r³. */
export const tideAt = (r: number, length = 2) => (C ** 2 * length) / ((C * RS_TIME) ** 2 * r ** 3);

// ── Numbers in words ─────────────────────────────────────────────────────────

export const clockText = (t: number, lang: UrlLang, digits = 1) =>
  t.toLocaleString(lang === "pt" ? "pt-BR" : "en", { minimumFractionDigits: digits, maximumFractionDigits: digits });

/** 48 s, 3 min 07 s. */
export function spanText(s: number): string {
  const all = Math.floor(s), min = Math.floor(all / 60), sec = all % 60;
  return min ? `${min} min ${String(sec).padStart(2, "0")} s` : `${sec} s`;
}
