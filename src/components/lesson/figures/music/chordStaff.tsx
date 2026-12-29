"use client";

// ── Notes on a treble staff ───────────────────────────────────────────────────
// Shared drawing for the modes and chords widgets: a staff with its clef (and a
// signature), and notes stacked on one stem position. Two notes a letter apart
// cannot sit on top of each other, so the upper one moves right; signs too
// close in height take columns to the left.

import { C } from "@/components/lesson/kit/figure";
import { CLEFS, Clef, StaffNote, ledgers } from "./staff";
import { AccidentalGlyph, type Acc, type Spelled } from "./accidentals";
import { FLAT_D, SHARP_D } from "./scales";

const { lines, anchor } = CLEFS.treble;

/** A staff from x0 to x1. `yOf` maps a staff position to y; `s` is half a line gap. */
export function TrebleStaff({ x0, x1, yOf, s, sig = 0 }: { x0: number; x1: number; yOf: (d: number) => number; s: number; sig?: number }) {
  const sigD = sig > 0 ? SHARP_D.slice(0, sig) : FLAT_D.slice(0, -sig);
  return (
    <g>
      {lines.map(d => <line key={d} x1={x0} x2={x1} y1={yOf(d)} y2={yOf(d)} stroke={C.fg} strokeOpacity={0.75} strokeWidth={1.2} />)}
      <Clef kind="treble" x={x0 + 20} y={yOf(anchor)} s={2 * s} color={C.fg} />
      {sigD.map((d, i) => <AccidentalGlyph key={i} a={(sig > 0 ? 1 : -1) as Acc} x={x0 + 48 + i * 2 * s} y={yOf(d)} s={2 * s} color={C.fg} />)}
    </g>
  );
}

/** One written note; `sign` false leaves its accidental to the signature. */
export function WrittenNote({ n, x, yOf, s, color, sign = n.a !== 0, filled = false }: {
  n: Spelled; x: number; yOf: (d: number) => number; s: number; color: string; sign?: boolean; filled?: boolean;
}) {
  return (
    <g>
      {sign && <AccidentalGlyph a={n.a} x={x - (n.a === -2 ? 4.2 : 3.4) * s} y={yOf(n.d)} s={2 * s} color={color} />}
      <StaffNote x={x} y={yOf(n.d)} s={2 * s} color={color} ledgerYs={ledgers(n.d, lines).map(yOf)} filled={filled} />
    </g>
  );
}

/** A chord, lowest note first. */
export function StackedNotes({ notes, x, yOf, s, colorOf, filled = false }: {
  notes: Spelled[]; x: number; yOf: (d: number) => number; s: number; colorOf: (i: number) => string; filled?: boolean;
}) {
  const shifted: boolean[] = [], column: number[] = [];
  notes.forEach((n, i) => {
    shifted[i] = i > 0 && n.d - notes[i - 1].d === 1 && !shifted[i - 1];
    if (n.a === 0) { column[i] = -1; return; }
    let c = 0;
    while (notes.some((m, j) => j < i && column[j] === c && n.d - m.d < 6)) c++;
    column[i] = c;
  });
  return (
    <g>
      {notes.map((n, i) => (
        <g key={i}>
          {n.a !== 0 && <AccidentalGlyph a={n.a} x={x - (3.6 + 2.6 * column[i]) * s} y={yOf(n.d)} s={2 * s} color={colorOf(i)} />}
          <StaffNote x={x + (shifted[i] ? 2.4 * s : 0)} y={yOf(n.d)} s={2 * s} color={colorOf(i)} ledgerYs={ledgers(n.d, lines).map(yOf)} filled={filled} />
        </g>
      ))}
    </g>
  );
}
