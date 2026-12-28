// ── Numbers in a figure's link (no React, so the tests can run it) ────────────
// Used by the figures' own <name>Link.ts files; see kit/shareLink.tsx.

/** { h: 3.2, t: 0.35 } → "h3.2_t0.35". Keys are lowercase letters; values are rounded to `digits` decimals (at most 6). */
export function packNumbers(values: Record<string, number>, digits = 3): string {
  return Object.entries(values).map(([k, n]) => `${k}${+n.toFixed(digits)}`).join("_");
}

/** "h3.2_t0.35" → { h: 3.2, t: 0.35 }. Pieces that do not parse are dropped, so a mangled link still opens. */
export function unpackNumbers(text: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const piece of text.split("_")) {
    const m = /^([a-z]+)(-?\d+(?:\.\d+)?)$/.exec(piece);
    if (m) out[m[1]] = Number(m[2]);
  }
  return out;
}

/** A number from a link, kept inside the slider's range; the default when it is missing. */
export const fromLink = (v: number | undefined, min: number, max: number, fallback: number) =>
  v === undefined || !Number.isFinite(v) ? fallback : Math.min(max, Math.max(min, v));
