// ── The faller's watch, as light from it arrives ─────────────────────────────
// One turn of the hand is the minute of the fall. The mark is where it crosses the
// horizon. `shift` is the frequency of its light against the first light seen (1 → 0).

import { CROSSING } from "@/lib/explore/fall";

const at = (t: number, r: number) => {
  const a = (t / 60) * 2 * Math.PI;
  return { x: 100 + r * Math.sin(a), y: 100 - r * Math.cos(a) };
};
const line = (t: number, from: number, to: number) => {
  const p = at(t, from), q = at(t, to);
  return { x1: p.x, y1: p.y, x2: q.x, y2: q.y };
};

/** White, through orange, to a dark red that can still be read. */
function tint(shift: number) {
  const s = Math.max(0, Math.min(1, shift));
  return `rgb(${Math.round(190 + 45 * Math.sqrt(s))},${Math.round(62 + 166 * s)},${Math.round(50 + 164 * s * s)})`;
}

export function Watch({ t, shift, label }: { t: number; shift: number; label: string }) {
  return (
    <svg className="xp-watch" viewBox="0 0 200 200" role="img" aria-label={label} style={{ color: tint(shift) }}>
      <circle cx="100" cy="100" r="92" />
      {Array.from({ length: 60 }, (_, i) => <line key={i} {...line(i, i % 5 ? 84 : 77, 88)} />)}
      <line className="mark" {...line(CROSSING, 70, 97)} />
      <line className="hand" {...line(t, -16, 72)} />
      <circle className="hub" cx="100" cy="100" r="4" />
    </svg>
  );
}
