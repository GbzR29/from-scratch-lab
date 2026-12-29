"use client";

// ── Melody drawing ────────────────────────────────────────────────────────────
// Shared by the melody widgets: the colour and name of a note's role against
// the chord, and a melody drawn as bars on a grid (time across, scale steps up).

import { C, T } from "@/components/lesson/kit/figure";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { keyChord, type NoteRole, type Tone } from "./harmony";

export const ROLE_COLOR: Record<NoteRole, string> = { chord: C.sky, passing: C.green, neighbour: C.teal, suspension: C.purple, anticipation: C.amber, free: C.red };
export const roleName = (t: TrackTranslations | undefined, r: NoteRole) => ({
  chord: tx(t, "figMus_mrChord", "chord tone"),
  passing: tx(t, "figMus_mrPassing", "passing note"),
  neighbour: tx(t, "figMus_mrNeighbour", "neighbour note"),
  suspension: tx(t, "figMus_mrSuspension", "suspension"),
  anticipation: tx(t, "figMus_mrAnticipation", "anticipation"),
  free: tx(t, "figMus_mrFree", "reached or left by leap"),
})[r];

/** The role colours in a row, as HTML so that they wrap on a phone. */
export function RoleLegend({ t, roles }: { t?: TrackTranslations; roles: NoteRole[] }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[var(--text-muted)]">
      {roles.map(r => <span key={r} className="flex items-center gap-1.5"><span className="w-3 h-3 rounded" style={{ background: ROLE_COLOR[r] }} />{roleName(t, r)}</span>)}
    </div>
  );
}

/** Scale degree 1…7 of step x. */
export const degreeOf = (x: number) => (((x % 7) + 7) % 7) + 1;
/** The chord on `deg` in C major, as "V · G". */
export const C_TONIC = { d: 28, a: 0 } as const;
export const numeralIn = (deg: number, seventh = false) => keyChord(C_TONIC, "major", deg, { seventh }).numeral;

/** Notes as bars: x0 + beat·bw across, `yOf(step)` up, the degree inside. */
export function MelodyBars({ notes, x0, bw, yOf, h, colorOf, lit }: {
  notes: Tone[]; x0: number; bw: number; yOf: (x: number) => number; h: number; colorOf: (i: number) => string; lit: number | null;
}) {
  const starts = notes.map((_, i) => notes.slice(0, i).reduce((s, n) => s + n.beats, 0));
  return (
    <g>
      {notes.map((n, i) => (
        <g key={i}>
          <rect x={x0 + starts[i] * bw + 1.5} y={yOf(n.x) - h / 2} width={n.beats * bw - 3} height={h} rx={4} fill={colorOf(i)} fillOpacity={lit === null || lit === i ? 0.95 : 0.6}
            stroke={lit === i ? C.fg : "none"} strokeWidth={2} />
          <T x={x0 + (starts[i] + n.beats / 2) * bw} y={yOf(n.x) + 3.5} anchor="middle" size={10} bold color="#fff">{degreeOf(n.x)}</T>
        </g>
      ))}
    </g>
  );
}
