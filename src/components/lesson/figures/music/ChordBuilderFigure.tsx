"use client";

import { useState } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { Btn, C, Choice, Figure, Readout, Row, T, useVisible } from "@/components/lesson/kit/figure";
import { VolumeSlider } from "@/components/lesson/kit/audio/VolumeSlider";
import { SoundButton } from "@/components/lesson/kit/audio/SoundButton";
import { InstrumentChoice, loadStatus } from "@/components/lesson/kit/audio/useInstrument";
import { NoteSurface } from "@/components/lesson/kit/audio/NoteSurface";
import { StackedNotes, TrebleStaff } from "./chordStaff";
import { CHORD_SIZES, chordOn, chordSymbol, fifth, invert, keyNo, nameOf, type ChordQ } from "./harmony";
import { chordName } from "./chordNames";
import { usePlayer } from "./usePlayer";

// ── What this figure shows ────────────────────────────────────────────────────
// A chord built by stacking thirds on a chosen root. Left, the notes on the
// staff in the chosen inversion; right, the same notes as a column measured in
// half steps, with the gap between neighbours. The colours follow the note's
// job (root, third, fifth, seventh) through every inversion, on the staff and
// on the instrument. Pressing a key makes it the root.

const W = 600, S = 6, PAD = 14, dHi = 43, dLo = 23, H = (dHi - dLo) * S + 2 * PAD;
const yOf = (d: number) => PAD + (dHi - d) * S;
const LO = 53, HI = 84;                                     // F3 … C6
const ROOTS = [0, 1, 2, 3, 4, 5, 6, -1, -2, -3, -4];        // C G D A E B F♯ F B♭ E♭ A♭
const FROM_KEY = [0, 7, 2, -3, 4, -1, 6, 1, -4, 3, -2, 5];  // the root a key asks for, by pitch class
const TRIADS: ChordQ[] = ["maj", "min", "dim", "aug"], SEVENTHS: ChordQ[] = ["maj7", "dom7", "min7", "hdim7", "dim7"];
const JOB = [C.sky, C.amber, C.green, C.purple];

export function MusicChordBuilderFigure({ t }: { t?: TrackTranslations }) {
  const [p, setP] = useState(0);
  const [q, setQ] = useState<ChordQ>("maj");
  const [inv, setInv] = useState(0);
  const vis = useVisible<HTMLDivElement>();
  const pl = usePlayer(vis.on);

  const build = (pp: number, qq: ChordQ, n: number) => {
    const r = fifth(pp), root = r.d > 31 ? { ...r, d: r.d - 7 } : r;        // G A B from the octave below
    return invert(chordOn(root, qq), n);
  };
  const size = CHORD_SIZES[q].length, notes = build(p, q, inv), keys = notes.map(keyNo);
  const job = (i: number) => (i + inv) % size;
  const root = notes[(size - inv) % size];
  // the chord together, then one note at a time, then together again
  const play = (pp = p, qq = q, n = inv) => {
    const ks = build(pp, qq, n).map(keyNo);
    pl.play([ks, ...ks.map(k => [k]), ks], { gap: 0.55, hold: 0.9, velocity: 0.68 });
  };
  const jobName = [tx(t, "figMus_chbRoot", "root"), tx(t, "figMus_chbThird", "third"), tx(t, "figMus_chbFifth", "fifth"), tx(t, "figMus_chbSeventh", "seventh")];
  const lit = pl.step !== null && pl.step >= 1 && pl.step <= size ? pl.step - 1 : null;

  // the column: 1 half step = `u` px
  const u = 9.5, yBase = H - 18, yCol = (m: number) => yBase - (m - keys[0]) * u;
  // names at least 13 px apart, even when two notes are a half step from each other
  const yName = keys.reduce<number[]>((ys, m, i) => [...ys, i === 0 ? yCol(m) : Math.min(yCol(m), ys[i - 1] - 13)], []);
  const gapName = (g: number) => ({ 1: tx(t, "figMus_chbG1", "half step"), 2: tx(t, "figMus_chbG2", "whole step"), 3: tx(t, "figMus_chbG3", "minor 3rd"), 4: tx(t, "figMus_chbG4", "major 3rd"), 5: tx(t, "figMus_chbG5", "4th"), 6: tx(t, "figMus_chbG6", "tritone") } as Record<number, string>)[g];
  const invNames = [tx(t, "figMus_chbInv0", "root position"), tx(t, "figMus_chbInv1", "1st inversion"), tx(t, "figMus_chbInv2", "2nd inversion"), tx(t, "figMus_chbInv3", "3rd inversion")];
  const pick = (qq: ChordQ) => { const n = Math.min(inv, CHORD_SIZES[qq].length - 1); setQ(qq); setInv(n); play(p, qq, n); };

  return (
    <Figure title={tx(t, "figMus_chbTitle", "Build a chord by stacking thirds")}
      head={<InstrumentChoice t={t} />}
      controls={<>
        <Row>
          <span className="text-[10px] font-mono text-[var(--text-muted)]">{jobName[0]}</span>
          {ROOTS.map(k => <Btn key={k} active={k === p} onClick={() => { setP(k); play(k); }}>{nameOf(fifth(k))}</Btn>)}
        </Row>
        <Row>
          <span className="text-[10px] font-mono text-[var(--text-muted)]">{tx(t, "figMus_chbTriads", "triads")}</span>
          <Choice value={q} onChange={pick} options={TRIADS.map(x => [x, chordName(t, x)] as const)} />
        </Row>
        <Row>
          <span className="text-[10px] font-mono text-[var(--text-muted)]">{tx(t, "figMus_chbSevenths", "sevenths")}</span>
          <Choice value={q} onChange={pick} options={SEVENTHS.map(x => [x, chordName(t, x)] as const)} />
        </Row>
        <Row>
          <Choice value={String(inv)} onChange={v => { setInv(Number(v)); play(p, q, Number(v)); }} options={invNames.slice(0, size).map((n, i) => [String(i), n] as const)} />
        </Row>
        <Row>
          <Readout color={C.sky}>{chordSymbol(root, q, notes[0])}</Readout>
          <Readout>{notes.map(nameOf).join(" ")}</Readout>
          <Readout>{tx(t, "figMus_chbFromRoot", "half steps from the root")}: {CHORD_SIZES[q].join(" ")}</Readout>
        </Row>
        <VolumeSlider t={t} />
      </>}
      note={tx(t, "figMus_chbNote", "Major and minor have the same outer notes: only the third (amber) moves, by one half step. Then compare the columns: major is 4 + 3, minor 3 + 4, diminished 3 + 3, augmented 4 + 4. Now invert the chord: the lowest note jumps up an octave, the gaps change, and one of them becomes a fourth, but the colours show it is the same three notes with the same jobs. The symbol then gains a slash and the name of the lowest note.")}>
      <div ref={vis.ref}>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none">
          <TrebleStaff x0={16} x1={300} yOf={yOf} s={S} />
          <StackedNotes notes={notes} x={190} yOf={yOf} s={S} colorOf={i => JOB[job(i)]} filled />
          {/* the column of half steps */}
          {keys.map((m, i) => {
            const y = yCol(m), color = JOB[job(i)], next = keys[i + 1];
            return (
              <g key={i}>
                {next !== undefined && <>
                  <rect x={372} y={yCol(next)} width={26} height={y - yCol(next)} fill={color} fillOpacity={0.16} />
                  <T x={362} y={(y + yCol(next)) / 2 + 4} anchor="end" size={12} bold color={C.fg}>{next - m}</T>
                  <T x={410} y={(y + yCol(next)) / 2 + 3.5} size={9}>{gapName(next - m)}</T>
                </>}
                <line x1={366} x2={404} y1={y} y2={y} stroke={color} strokeWidth={lit === i ? 6 : 3.5} strokeLinecap="round" />
                <T x={484} y={yName[i] + 4} size={12} bold color={color}>{nameOf(notes[i])}</T>
                <T x={514} y={yName[i] + 4} size={10} color={color}>{jobName[job(i)]}</T>
              </g>
            );
          })}
        </svg>
        <div className="px-3 pb-3 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <SoundButton on={pl.playing} onClick={() => play()}>{tx(t, "figMus_chbPlay", "play the chord")}</SoundButton>
            {loadStatus(t, pl.inst, pl.load) && <span className="text-[11px] font-mono text-[var(--text-muted)]">{loadStatus(t, pl.inst, pl.load)}</span>}
          </div>
          <NoteSurface t={t} lo={LO} hi={HI} pressed={new Set<number>()} onUp={() => {}} labels="c"
            onDown={m => { const k = FROM_KEY[((m % 12) + 12) % 12]; setP(k); play(k); }}
            keyColor={m => { const i = keys.indexOf(m); return i < 0 ? null : JOB[job(i)]; }}
            ariaLabel={tx(t, "figMus_chbAria", "piano keyboard: press a key to build the chord on it")}
            guitarAriaLabel={tx(t, "figMus_chbNeckAria", "guitar neck: press a note to build the chord on it")} />
        </div>
      </div>
    </Figure>
  );
}
