"use client";

import { useState } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { Btn, C, Choice, Figure, Readout, Row, Slider, T, useVisible } from "@/components/lesson/kit/figure";
import { VolumeSlider } from "@/components/lesson/kit/audio/VolumeSlider";
import { SoundButton } from "@/components/lesson/kit/audio/SoundButton";
import { InstrumentChoice, loadStatus } from "@/components/lesson/kit/audio/useInstrument";
import { noteName, pitchClass } from "@/components/lesson/kit/audio/notes";
import { bassOf, chordSymbol, fifth, keyChord, keyNo, nameOf, travel, voiceRun, type KeyMode } from "./harmony";
import { usePulseLoop, type Hit } from "./usePulseLoop";

// ── What this figure shows ────────────────────────────────────────────────────
// Four chords in a loop, chosen by degree in any key, drawn as a piano roll: a
// bass on the roots and three upper voices, joined from chord to chord. In
// "blocks" every chord is in root position and the voices jump; in "smooth"
// each chord takes the inversion nearest to the last one, so shared notes stay
// and the others move by step. In minor, V and vii° use the raised 7th.

type Job = "T" | "S" | "D";
const JOB: Record<number, Job> = { 1: "T", 2: "S", 3: "T", 4: "S", 5: "D", 6: "T", 7: "D" };
const COLOR: Record<Job, string> = { T: C.sky, S: C.amber, D: C.red };
const PRESETS: Record<KeyMode, number[][]> = {
  major: [[1, 5, 6, 4], [1, 4, 5, 1], [2, 5, 1, 1], [1, 6, 4, 5], [1, 5, 6, 5]],
  minor: [[1, 6, 3, 7], [1, 4, 5, 1], [2, 5, 1, 1], [1, 7, 6, 5]],
};
const W = 600, X0 = 40, X1 = 590, Y0 = 48, LO = 39, HI = 80, U = 5.2, H = Y0 + (HI - LO) * U + 10;
const yOf = (m: number) => Y0 + (HI - m) * U;
const KEYS = [-4, -3, -2, -1, 0, 1, 2, 3, 4, 5];

export function MusicProgressionFigure({ t }: { t?: TrackTranslations }) {
  const [mode, setMode] = useState<KeyMode>("major");
  const [p, setP] = useState(0);
  const [degs, setDegs] = useState([1, 5, 6, 4]);
  const [slot, setSlot] = useState(0);
  const [smooth, setSmooth] = useState(true);
  const [seventh, setSeventh] = useState(false);
  const [bpm, setBpm] = useState(84);
  const vis = useVisible<HTMLDivElement>();

  const chord = (k: number) => {
    const lead = mode === "minor" && (k === 5 || (k === 7 && raised7(degs)));
    return keyChord(fifth(p), mode, k, { seventh: seventh && k === 5, lead });
  };
  const chords = degs.map(chord), upper = voiceRun(chords, smooth), basses = chords.map(bassOf);
  const moved = upper.slice(1).reduce((s, v, i) => s + travel(upper[i], v), 0);

  // a bar per chord: bass and chord on 1, the chord again, softer, on 3
  const pulses = chords.flatMap((_, i): Hit[][] => [0, 1, 2, 3].map(b => b % 2 ? [] : [
    ...(b === 0 ? [{ note: basses[i], vel: 0.75, ring: 230 / bpm } as Hit] : []),
    ...upper[i].map(m => ({ note: m, vel: b === 0 ? 0.6 : 0.42, ring: 112 / bpm }) as Hit),
  ]));
  const loop = usePulseLoop(vis.on, { pulses, spp: 60 / bpm });
  const now = loop.pulse === null ? null : Math.floor(loop.pulse / 4);

  const cw = (X1 - X0) / 4, x = (i: number) => X0 + i * cw;
  const roman = (list: number[]) => list.map(k => keyChord(fifth(p), mode, k, { lead: mode === "minor" && k === 5 }).numeral).join(" ");
  const jobName: Record<Job, string> = { T: tx(t, "figMus_prgT", "home"), S: tx(t, "figMus_prgS", "away"), D: tx(t, "figMus_prgD", "tension") };
  const status = loadStatus(t, loop.inst, loop.notesLoad);

  return (
    <Figure title={tx(t, "figMus_prgTitle", "Four chords in a loop")}
      head={<InstrumentChoice t={t} onChange={() => { if (loop.running) loop.prepareNotes(); }} />}
      controls={<>
        <Row>
          <Choice value={mode} onChange={m => { setMode(m); setDegs(PRESETS[m][0]); }} options={[["major", tx(t, "figMus_sbMajor", "major")], ["minor", tx(t, "figMus_mnMinor", "minor")]]} />
          <span className="text-[10px] font-mono text-[var(--text-muted)]">{tx(t, "figMus_prgKey", "key")}</span>
          {KEYS.map(k => <Btn key={k} active={k === p} onClick={() => setP(k)}>{nameOf(fifth(k))}</Btn>)}
        </Row>
        <Row>
          <span className="text-[10px] font-mono text-[var(--text-muted)]">{tx(t, "figMus_prgReady", "ready-made")}</span>
          {PRESETS[mode].map(list => <Btn key={list.join()} active={list.join() === degs.join()} onClick={() => setDegs(list)}>{roman(list)}</Btn>)}
        </Row>
        <Row>
          <span className="text-[10px] font-mono text-[var(--text-muted)]">{tx(t, "figMus_prgSlot", "chord")} {slot + 1}</span>
          {[1, 2, 3, 4, 5, 6, 7].map(k => {
            const c = chord(k);
            return <Btn key={k} active={degs[slot] === k} onClick={() => setDegs(d => d.map((v, i) => (i === slot ? k : v)))}>{c.numeral} · {chordSymbol(c.root, c.q)}</Btn>;
          })}
        </Row>
        <Row>
          <Choice value={smooth ? "s" : "b"} onChange={v => setSmooth(v === "s")} options={[["s", tx(t, "figMus_prgSmooth", "smooth voices")], ["b", tx(t, "figMus_prgBlocks", "root-position blocks")]]} />
          <Btn active={seventh} onClick={() => setSeventh(v => !v)}>V → V7</Btn>
        </Row>
        <Slider label={tx(t, "figMus_meBpm", "tempo (BPM)")} value={bpm} min={50} max={140} step={1} onChange={setBpm} fmt={v => `${v} BPM`} width="w-28" />
        <Row>
          <Readout color={smooth ? C.green : C.red}>{tx(t, "figMus_prgMoved", "the three upper voices move")} {moved} {tx(t, "figMus_prgHalf", "half steps in total")}</Readout>
        </Row>
        <VolumeSlider t={t} />
      </>}
      note={tx(t, "figMus_prgNote", "Click a chord in the drawing, then choose another degree for it. The colour says its job: home, away or tension. Try ending the loop on V, then on I, and hear whether it asks to go on. Then switch between smooth voices and blocks: the chords are the same, but in blocks the whole hand jumps, and in smooth voices a note shared by two chords stays where it is (the flat lines). Change the key: the numerals, the shape and the feeling stay, only the letters change.")}>
      <div ref={vis.ref}>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none">
          {[48, 60, 72].map(m => <g key={m}><line x1={X0} x2={X1} y1={yOf(m)} y2={yOf(m)} stroke={C.grid} /><T x={X0 - 6} y={yOf(m) + 3} anchor="end" size={9}>{noteName(m)}</T></g>)}
          {chords.map((c, i) => {
            const color = COLOR[JOB[c.deg]], spelled = (m: number) => nameOf(c.notes.find(n => pitchClass(keyNo(n)) === pitchClass(m))!);
            return (
              <g key={i} onClick={() => setSlot(i)} style={{ cursor: "pointer" }}>
                <rect x={x(i) + 2} y={2} width={cw - 4} height={H - 4} rx={8} fill={color} fillOpacity={now === i ? 0.2 : 0.06} stroke={slot === i ? color : "transparent"} strokeWidth={2} />
                <T x={x(i) + 12} y={21} size={17} bold color={color}>{c.numeral}</T>
                <T x={x(i) + cw - 12} y={21} anchor="end" size={14} bold color={C.fg}>{chordSymbol(c.root, c.q)}</T>
                <T x={x(i) + 12} y={35} size={9} color={color}>{jobName[JOB[c.deg]]}</T>
                {[basses[i], ...upper[i]].map((m, v) => (
                  <g key={v}>
                    <rect x={x(i) + 14} y={yOf(m) - 5.5} width={cw - 44} height={11} rx={4} fill={v === 0 ? C.muted : color} fillOpacity={0.85} />
                    <T x={x(i) + 20} y={yOf(m) + 3.5} size={9.5} bold color="#fff">{spelled(m)}</T>
                  </g>
                ))}
                {i < 3 && upper[i].map((m, v) => <line key={v} x1={x(i) + cw - 30} x2={x(i + 1) + 14} y1={yOf(m)} y2={yOf(upper[i + 1][v])} stroke={m === upper[i + 1][v] ? C.green : C.muted} strokeWidth={m === upper[i + 1][v] ? 2.6 : 1.5} />)}
              </g>
            );
          })}
        </svg>
        <div className="px-3 pb-3 flex flex-wrap items-center gap-2">
          <SoundButton on={loop.running} onClick={() => loop.toggle(false, true)}>{loop.running ? tx(t, "figMus_stop", "stop") : tx(t, "figMus_prgPlay", "play the loop")}</SoundButton>
          {status && <span className="text-[11px] font-mono text-[var(--text-muted)]">{status}</span>}
        </div>
      </div>
    </Figure>
  );
}

/** In minor, degree 7 is the plain major VII (G in A minor), unless it leads straight to the tonic: then it is vii° on the raised note. */
function raised7(degs: number[]) {
  const i = degs.indexOf(7);
  return i >= 0 && degs[(i + 1) % degs.length] === 1;
}
