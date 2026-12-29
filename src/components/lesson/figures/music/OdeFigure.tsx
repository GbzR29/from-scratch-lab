"use client";

import { useMemo, useState } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { C, Choice, Figure, Row, T, useVisible } from "@/components/lesson/kit/figure";
import { VolumeSlider } from "@/components/lesson/kit/audio/VolumeSlider";
import { SoundButton } from "@/components/lesson/kit/audio/SoundButton";
import { InstrumentChoice, loadStatus } from "@/components/lesson/kit/audio/useInstrument";
import { ODE, bassOf, keyChord, majorStep, noteRole, voiceRun } from "./harmony";
import { C_TONIC, MelodyBars, ROLE_COLOR, RoleLegend, numeralIn } from "./melodyParts";
import { usePulseLoop, type Hit } from "./usePulseLoop";

// ── What this figure shows ────────────────────────────────────────────────────
// The "Ode to Joy" tune, in C, taken apart: four phrases of four bars (A A' B
// A'), a chord every half bar, every note coloured by its role against its
// chord. Plays one phrase or the whole tune, with or without the chords; while
// the whole tune plays, the drawing follows it.

const W = 600, X0 = 26, BW = (W - X0 - 10) / 16, STEP = 15, Y_CH = 22, Y_TOP = 52, H = Y_TOP + 8 * STEP + 26;
const yOf = (x: number) => Y_TOP + (4 - x) * STEP;          // steps 5 (top) … 5 below the tonic
const SPP = 0.27;                                           // seconds per half beat
const SEGMENTS = 32;                                        // half beats per phrase

export function MusicOdeFigure({ t }: { t?: TrackTranslations }) {
  const [part, setPart] = useState("0");
  const [whole, setWhole] = useState(false);
  const [backing, setBacking] = useState<"yes" | "no">("yes");
  const vis = useVisible<HTMLDivElement>();

  // every phrase as 32 half beats of hits
  const phrases = useMemo(() => {
    const cs = ODE.flatMap(f => f.chords.map(d => keyChord(C_TONIC, "major", d))), vs = voiceRun(cs, true);
    return ODE.map((f, k) => {
      const out: Hit[][] = Array.from({ length: SEGMENTS }, () => []);
      let at = 0;
      for (const n of f.notes) { out[at * 2].push({ note: majorStep(72, n.x), vel: 0.85, ring: n.beats * 2 * SPP * 0.96 }); at += n.beats; }
      if (backing === "yes") f.chords.forEach((_, i) => {
        const c = k * 8 + i;
        out[i * 4].push({ note: bassOf(cs[c]), vel: 0.5, ring: 4 * SPP }, ...vs[c].map(m => ({ note: m, vel: 0.36, ring: 4 * SPP })));
      });
      return out;
    });
  }, [backing]);
  const loop = usePulseLoop(vis.on, { pulses: whole ? phrases.flat() : phrases[Number(part)], spp: SPP });

  const cur = whole && loop.pulse !== null ? Math.floor(loop.pulse / SEGMENTS) : Number(part), f = ODE[cur];
  const half = loop.pulse === null ? null : loop.pulse % SEGMENTS;
  const starts = f.notes.map((_, i) => f.notes.slice(0, i).reduce((s, n) => s + n.beats, 0));
  const lit = half === null ? null : starts.reduce((best, s, i) => (s * 2 <= half ? i : best), 0);
  const roles = f.notes.map((n, i) => noteRole(f.notes[i - 1]?.x ?? null, n.x, f.notes[i + 1]?.x ?? null, f.chords[Math.floor(starts[i] / 2)]));
  const ending = [
    tx(t, "figMus_odeE0", "ends on degree 2 over V: a question"), tx(t, "figMus_odeE1", "ends on degree 1 over I: the answer"),
    tx(t, "figMus_odeE2", "new material, and an end on V that asks for the return"), tx(t, "figMus_odeE3", "the answer again: home"),
  ][cur];
  const start = (all: boolean) => { const same = loop.running && whole === all; setWhole(all); if (!loop.running || same) loop.toggle(false, true); };
  const status = loadStatus(t, loop.inst, loop.notesLoad);

  return (
    <Figure title={tx(t, "figMus_odeTitle", "Ode to Joy, taken apart")}
      head={<InstrumentChoice t={t} onChange={() => { if (loop.running) loop.prepareNotes(); }} />}
      controls={<>
        <Row>
          <span className="text-[10px] font-mono text-[var(--text-muted)]">{tx(t, "figMus_odePhrase", "phrase")}</span>
          <Choice value={String(cur)} onChange={v => { setPart(v); setWhole(false); }} options={ODE.map((o, i) => [String(i), `${i + 1} · ${o.id}`] as const)} />
        </Row>
        <Row>
          <Choice value={backing} onChange={setBacking} options={[["yes", tx(t, "figMus_odeWith", "with chords")], ["no", tx(t, "figMus_odeWithout", "melody alone")]]} />
        </Row>
        <VolumeSlider t={t} />
      </>}
      note={tx(t, "figMus_odeNote", "The numbers are scale degrees. Play phrase 1, then phrase 2: they are the same except for the last bar, and that bar decides whether the tune asks or answers. Look at the first note of each bar: it is always a chord tone, and the notes that are not mostly pass by step from one chord tone to the next. The short amber note near the end is an anticipation: it plays the next chord's note a little early. Then play the melody alone and notice that you still hear where the chords would change.")}>
      <div ref={vis.ref}>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none">
          {f.chords.map((d, i) => (
            <g key={i}>
              <rect x={X0 + i * 2 * BW + 1} y={4} width={2 * BW - 2} height={26} rx={5} fill={C.muted} fillOpacity={half !== null && Math.floor(half / 4) === i ? 0.35 : 0.12} />
              <T x={X0 + (i * 2 + 1) * BW} y={Y_CH} anchor="middle" size={13} bold color={C.fg}>{numeralIn(d)}</T>
            </g>
          ))}
          {Array.from({ length: 8 }, (_, k) => 4 - k).map(x => (
            <g key={x}>
              <line x1={X0} x2={W - 10} y1={yOf(x)} y2={yOf(x)} stroke={x === 0 ? C.axis : C.grid} strokeWidth={x === 0 ? 1.6 : 1} />
              {x === 0 && <T x={X0 - 6} y={yOf(x) + 3} anchor="end" size={10} bold color={C.fg}>1</T>}
            </g>
          ))}
          {[0, 1, 2, 3, 4].map(b => <line key={b} x1={X0 + b * 4 * BW} x2={X0 + b * 4 * BW} y1={34} y2={yOf(-3) + 10} stroke={C.axis} strokeWidth={1.2} />)}
          <MelodyBars notes={f.notes} x0={X0} bw={BW} yOf={yOf} h={14} colorOf={i => ROLE_COLOR[roles[i]]} lit={lit} />
          <T x={W - 10} y={H - 6} anchor="end" size={11} bold color={C.fg}>{ending}</T>
        </svg>
        <div className="px-3 pb-3 space-y-2">
          <RoleLegend t={t} roles={["chord", "passing", "neighbour", "suspension", "anticipation", "free"]} />
          <div className="flex flex-wrap items-center gap-2">
            <SoundButton on={loop.running && !whole} onClick={() => start(false)}>{loop.running && !whole ? tx(t, "figMus_stop", "stop") : tx(t, "figMus_odePlayOne", "play this phrase")}</SoundButton>
            <SoundButton on={loop.running && whole} onClick={() => start(true)}>{loop.running && whole ? tx(t, "figMus_stop", "stop") : tx(t, "figMus_odePlayAll", "play all four")}</SoundButton>
            {status && <span className="text-[11px] font-mono text-[var(--text-muted)]">{status}</span>}
          </div>
        </div>
      </div>
    </Figure>
  );
}
