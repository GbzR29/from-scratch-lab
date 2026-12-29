"use client";

import { useState } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { Btn, C, Figure, Readout, Row, Slider, T, useVisible } from "@/components/lesson/kit/figure";
import { VolumeSlider } from "@/components/lesson/kit/audio/VolumeSlider";
import { SoundButton } from "@/components/lesson/kit/audio/SoundButton";
import { InstrumentChoice, loadStatus } from "@/components/lesson/kit/audio/useInstrument";
import { bassOf, inChord, keyChord, majorStep, noteRole, voiceRun } from "./harmony";
import { C_TONIC, ROLE_COLOR, RoleLegend, degreeOf } from "./melodyParts";
import { usePulseLoop, type Hit } from "./usePulseLoop";

// ── What this figure shows ────────────────────────────────────────────────────
// A melody editor: 16 beats over I V vi IV in C, one note per beat, on the
// steps of the scale. Rows that belong to the bar's chord are tinted; each
// note takes the colour of its role, recomputed as its neighbours change.

const CHORDS = [1, 5, 6, 4], N = 16, ROWS = 9;              // steps 0 … 8, degree 1 up to degree 2 an octave higher
const W = 600, X0 = 30, CW = (W - X0 - 8) / N, RH = 28, Y0 = 30, H = Y0 + ROWS * RH + 18;
const yTop = (x: number) => Y0 + (ROWS - 1 - x) * RH;
type Line = (number | null)[];
const TONES: Line = [2, 4, 2, 0, 1, 4, 6, 4, 5, 7, 5, 2, 3, 5, 3, 0];
const WALK: Line = [2, 3, 4, 2, 1, 2, 1, 4, 5, 6, 7, 5, 5, 4, 3, null];
const LEAPS: Line = [1, 5, 3, 6, 0, 5, 2, 7, 1, 6, 3, 8, 1, 6, 4, 1];

const cs = CHORDS.map(d => keyChord(C_TONIC, "major", d)), vs = voiceRun(cs, true);

export function MusicMelodyEditorFigure({ t }: { t?: TrackTranslations }) {
  const [line, setLine] = useState<Line>(WALK);
  const [bpm, setBpm] = useState(110);
  const vis = useVisible<HTMLDivElement>();
  const spp = 60 / bpm;

  const pulses = line.map((x, i): Hit[] => [
    ...(x === null ? [] : [{ note: majorStep(72, x), vel: 0.85, ring: spp * 0.95 }]),
    ...(i % 4 === 0 ? [{ note: bassOf(cs[i / 4]), vel: 0.55, ring: spp * 3.8 }, ...vs[i / 4].map(m => ({ note: m, vel: 0.36, ring: spp * 3.8 }))] : []),
  ]);
  const loop = usePulseLoop(vis.on, { pulses, spp });
  const status = loadStatus(t, loop.inst, loop.notesLoad);
  const set = (i: number, x: number) => setLine(l => l.map((v, k) => (k === i ? (v === x ? null : x) : v)));
  const strong = line.map((x, i) => ({ x, i })).filter(({ x, i }) => i % 2 === 0 && x !== null);
  const good = strong.filter(({ x, i }) => inChord(x!, CHORDS[Math.floor(i / 4)])).length;

  return (
    <Figure title={tx(t, "figMus_medTitle", "Write a melody over four chords")}
      head={<InstrumentChoice t={t} onChange={() => { if (loop.running) loop.prepareNotes(); }} />}
      controls={<>
        <Row>
          <span className="text-[10px] font-mono text-[var(--text-muted)]">{tx(t, "figMus_medStart", "start from")}</span>
          <Btn onClick={() => setLine(TONES)}>{tx(t, "figMus_medTones", "only chord tones")}</Btn>
          <Btn onClick={() => setLine(WALK)}>{tx(t, "figMus_medWalk", "steps between chord tones")}</Btn>
          <Btn onClick={() => setLine(LEAPS)}>{tx(t, "figMus_medLeaps", "leaps outside the chord")}</Btn>
          <Btn onClick={() => setLine(Array(N).fill(null))}>{tx(t, "figMus_medClear", "empty")}</Btn>
        </Row>
        <Slider label={tx(t, "figMus_meBpm", "tempo (BPM)")} value={bpm} min={60} max={180} step={1} onChange={setBpm} fmt={v => `${v} BPM`} width="w-28" />
        <Row><Readout color={good === strong.length ? C.green : C.amber}>{tx(t, "figMus_medStrong", "chord tones on beats 1 and 3")}: {good} / {strong.length}</Readout></Row>
        <VolumeSlider t={t} />
      </>}
      note={tx(t, "figMus_medNote", "Click a cell to put a note there, and click the note to remove it. The tinted rows belong to the chord of that bar. Compare the three starting melodies: only chord tones is safe but sounds like a broken chord; steps between chord tones sounds like a tune; leaps outside the chord sounds lost. Then write your own while it plays. A good start: chord tones on beats 1 and 3, steps between them, and degree 1 or 3 at the end.")}>
      <div ref={vis.ref}>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none">
          {CHORDS.map((_, b) => <T key={b} x={X0 + (b * 4 + 2) * CW} y={20} anchor="middle" size={14} bold color={C.fg}>{cs[b].numeral} · {["C", "G", "Am", "F"][b]}</T>)}
          {Array.from({ length: ROWS }, (_, x) => <T key={x} x={X0 - 8} y={yTop(x) + 18} anchor="end" size={10} bold={x % 7 === 0}>{degreeOf(x)}</T>)}
          {line.map((v, i) => Array.from({ length: ROWS }, (_, x) => {
            const fits = inChord(x, CHORDS[Math.floor(i / 4)]), on = v === x;
            const role = on ? noteRole(line[i - 1] ?? null, x, line[i + 1] ?? null, CHORDS[Math.floor(i / 4)]) : null;
            return (
              <g key={`${i},${x}`} onClick={() => set(i, x)} style={{ cursor: "pointer" }}>
                <rect x={X0 + i * CW + 0.8} y={yTop(x) + 0.8} width={CW - 1.6} height={RH - 1.6} rx={4}
                  fill={role ? ROLE_COLOR[role] : fits ? C.sky : C.muted} fillOpacity={role ? 0.95 : (fits ? 0.17 : 0.06) + (loop.pulse === i ? 0.14 : 0)}
                  stroke={on && loop.pulse === i ? C.fg : "none"} strokeWidth={2} />
                {on && <T x={X0 + (i + 0.5) * CW} y={yTop(x) + 18} anchor="middle" size={11} bold color="#fff">{degreeOf(x)}</T>}
              </g>
            );
          }))}
          {[0, 1, 2, 3, 4].map(b => <line key={b} x1={X0 + b * 4 * CW} x2={X0 + b * 4 * CW} y1={Y0 - 4} y2={Y0 + ROWS * RH + 4} stroke={C.axis} strokeWidth={1.5} />)}
          {line.map((_, i) => <T key={i} x={X0 + (i + 0.5) * CW} y={H - 3} anchor="middle" size={10} bold={i % 2 === 0} color={i % 2 === 0 ? C.fg : C.muted}>{(i % 4) + 1}</T>)}
        </svg>
        <div className="px-3 pb-3 space-y-2">
          <RoleLegend t={t} roles={["chord", "passing", "neighbour", "suspension", "anticipation", "free"]} />
          <div className="flex flex-wrap items-center gap-2">
            <SoundButton on={loop.running} onClick={() => loop.toggle(false, true)}>{loop.running ? tx(t, "figMus_stop", "stop") : tx(t, "figMus_medPlay", "play the melody")}</SoundButton>
            {status && <span className="text-[11px] font-mono text-[var(--text-muted)]">{status}</span>}
          </div>
        </div>
      </div>
    </Figure>
  );
}
