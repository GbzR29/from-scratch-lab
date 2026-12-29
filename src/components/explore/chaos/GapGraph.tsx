// ── Distance against time ────────────────────────────────────────────────────
// Logarithmic: each mark is a thousand times the one below, so growth by a fixed
// factor per second is a straight line. The previous run stays behind, faded. `at` is
// the instant on screen when time is moved by hand.

import type { UrlLang } from "@/lib/tracks/urls";

export type Track = [time: number, gap: number][];

const W = 300, H = 132, LEFT = 74, TOP = 8, BOTTOM = 18;
const MARKS = [0, -3, -6, -9];

export function GapGraph({ now, before, label, beforeLabel, lang, at }: {
  now: Track; before: Track | null; label: string; beforeLabel: string; lang: UrlLang; at: number | null;
}) {
  const end = Math.max(12, now.at(-1)?.[0] ?? 0, before?.at(-1)?.[0] ?? 0);
  const x = (t: number) => LEFT + (t / end) * (W - LEFT - 4);
  const y = (gap: number) => TOP + ((0.6 - Math.max(-9.6, Math.log10(gap || 1e-10))) / 10.2) * (H - TOP - BOTTOM);
  const path = (track: Track) => track.map(([t, g], i) => `${i ? "L" : "M"}${x(t).toFixed(1)},${y(g).toFixed(1)}`).join("");
  const mark = (e: number) => (e === 0 ? "1 m" : `${(10 ** (e + 3)).toFixed(-e - 3).replace(".", lang === "pt" ? "," : ".")} mm`);
  const tip = now.at(-1);
  return (
    <figure className="xp-graph">
      <figcaption>{label}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        {MARKS.map((e) => (
          <g key={e}>
            <line x1={LEFT} x2={W} y1={y(10 ** e)} y2={y(10 ** e)} className="rule" />
            <text x={LEFT - 6} y={y(10 ** e) + 3.5} textAnchor="end">{mark(e)}</text>
          </g>
        ))}
        {before && <path d={path(before)} className="before" />}
        {before && before.length > 1 && <text x={x(before.at(-1)![0])} y={H - 4} textAnchor="end">{beforeLabel}: {Math.round(before.at(-1)![0])} s</text>}
        <path d={path(now)} className="now" />
        {tip && at === null && <circle cx={x(tip[0])} cy={y(tip[1])} r="3" className="tip" />}
        {tip && at !== null && at <= tip[0] && <line x1={x(at)} x2={x(at)} y1={TOP} y2={H - BOTTOM} className="cursor" />}
      </svg>
    </figure>
  );
}
