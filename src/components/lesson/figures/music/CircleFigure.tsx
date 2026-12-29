"use client";

import { useState } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { C, Figure, Readout, Row, T, useVisible } from "@/components/lesson/kit/figure";
import { VolumeSlider } from "@/components/lesson/kit/audio/VolumeSlider";
import { SoundButton } from "@/components/lesson/kit/audio/SoundButton";
import { InstrumentChoice, loadStatus } from "@/components/lesson/kit/audio/useInstrument";
import { bassOf, chordSymbol, fifth, keyChord, nameOf, voiceRun } from "./harmony";
import { usePlayer } from "./usePlayer";

// ── What this figure shows ────────────────────────────────────────────────────
// The circle of fifths: the line of fifths bent round, since twelve fifths come
// back to the same key. Outer ring, the major keys; inner ring, their relative
// minors. Around the chosen key, the six major and minor chords of the key are
// its own wedge and the two beside it, which the figure frames and numbers.
// The dashed arc is the distance from the key chosen before.

const W = 600, H = 400, CX = 300, CY = 200, R0 = 74, R1 = 122, R2 = 180;
const NAMES = Array.from({ length: 12 }, (_, i) => (i > 6 ? i - 12 : i));     // 0 1 … 6 −5 … −1
const rad = (i: number) => (i * 30 - 90) * Math.PI / 180;
const pt = (r: number, i: number): [number, number] => [CX + r * Math.cos(rad(i)), CY + r * Math.sin(rad(i))];
const wedge = (ra: number, rb: number, i: number, j = i) => {
  const [a, b, c, d] = [pt(ra, i - 0.5), pt(rb, i - 0.5), pt(rb, j + 0.5), pt(ra, j + 0.5)].map(q => q.map(v => v.toFixed(1)).join());
  return `M${a} L${b} A${rb},${rb} 0 0 1 ${c} L${d} A${ra},${ra} 0 0 0 ${a} Z`;
};

export function MusicCircleFigure({ t }: { t?: TrackTranslations }) {
  const [i0, setI] = useState(0);                            // 0…11 clockwise from C
  const [from, setFrom] = useState<number | null>(null);
  const [sounding, setSounding] = useState<number[]>([]);
  const vis = useVisible<HTMLDivElement>();
  const pl = usePlayer(vis.on);

  const p = NAMES[i0], tonic = fifth(p);
  const chords = [1, 2, 3, 4, 5, 6, 7].map(k => keyChord(tonic, "major", k));
  const play = (degs: number[], pos = p) => {
    const cs = degs.map(k => keyChord(fifth(pos), "major", k)), vs = voiceRun(cs, true);
    setSounding(degs);
    pl.play(cs.map((c, i) => [bassOf(c), ...vs[i]]), { gap: 0.8, hold: 1, velocity: 0.62 });
  };
  const choose = (i: number) => { if (i !== i0) setFrom(i0); setI(i); play([1, 4, 5, 1], NAMES[i]); };
  const dist = from === null ? 0 : Math.min((i0 - from + 12) % 12, (from - i0 + 12) % 12);
  // the degree of the wedge at ring position i, if its chord belongs to the key
  const major = (i: number) => ({ 0: 1, 1: 5, 11: 4 } as Record<number, number>)[(i - i0 + 12) % 12];
  const minor = (i: number) => ({ 0: 6, 1: 3, 11: 2 } as Record<number, number>)[(i - i0 + 12) % 12];
  const now = pl.step === null ? null : sounding[pl.step];
  const signs = (q: number) => (q === 0 ? "0" : `${Math.abs(q)}${q > 0 ? "♯" : "♭"}`);

  return (
    <Figure title={tx(t, "figMus_cirTitle", "The circle of fifths")}
      head={<InstrumentChoice t={t} />}
      controls={<>
        <Row>
          <Readout color={C.sky}>{nameOf(tonic)} {tx(t, "figMus_sbMajor", "major")} · {signs(p)}</Readout>
          <Readout>{chords.map(c => `${c.numeral} ${chordSymbol(c.root, c.q)}`).join(" · ")}</Readout>
          {from !== null && <Readout color={C.amber}>
            {nameOf(fifth(NAMES[from]))} → {nameOf(tonic)}: {dist} {dist === 1 ? tx(t, "figMus_cirStep", "step on the circle") : tx(t, "figMus_cirSteps", "steps on the circle")}, {dist < 6 ? 7 - dist : 2} {tx(t, "figMus_cirCommon", "keys of the piano in common")}
          </Readout>}
        </Row>
        <VolumeSlider t={t} />
      </>}
      note={tx(t, "figMus_cirNote", "Click a key. Its wedge and the two beside it hold six of its seven chords: I in the middle, V clockwise, IV the other way, and inside them their relative minors, vi, iii and ii. Only the diminished chord vii° is missing. Now pick another key: the closer it is on the circle, the more notes the two keys share, which is why songs that change key most often move to a neighbour.")}>
      <div ref={vis.ref}>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none">
          {NAMES.map((q, i) => {
            const M = major(i), m = minor(i), [x, y] = pt((R1 + R2) / 2, i), [mx, my] = pt((R0 + R1) / 2, i), [sx, sy] = pt(R2 + 13, i);
            return (
              <g key={i} onClick={() => choose(i)} style={{ cursor: "pointer" }} role="button" tabIndex={0}
                aria-label={`${nameOf(fifth(q))} ${tx(t, "figMus_sbMajor", "major")}`}
                onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(i); } }}>
                <path d={wedge(R1, R2, i)} fill={M && now === M ? C.green : i === i0 ? C.sky : M ? C.sky : "transparent"} fillOpacity={M && now === M ? 0.55 : i === i0 ? 0.35 : 0.14} stroke={C.axis} />
                <path d={wedge(R0, R1, i)} fill={m && now === m ? C.green : m ? C.purple : "transparent"} fillOpacity={m && now === m ? 0.55 : 0.15} stroke={C.axis} />
                <T x={x} y={y + (M ? 1 : 6)} anchor="middle" size={17} bold color={C.fg}>{nameOf(fifth(q))}</T>
                {M && <T x={x} y={y + 16} anchor="middle" size={11} bold color={C.sky}>{["I", "", "", "IV", "V"][M - 1]}</T>}
                <T x={mx} y={my + (m ? 0 : 4)} anchor="middle" size={11.5} bold={!!m} color={C.fg}>{nameOf(fifth(q + 3))}m</T>
                {m && <T x={mx} y={my + 13} anchor="middle" size={10} bold color={C.purple}>{["", "ii", "iii", "", "", "vi"][m - 1]}</T>}
                <T x={sx} y={sy + 3} anchor="middle" size={9.5}>{signs(q)}</T>
              </g>
            );
          })}
          <path d={wedge(R0, R2, i0 - 1, i0 + 1)} fill="none" stroke={C.sky} strokeWidth={2.6} pointerEvents="none" />
          {from !== null && dist > 0 && (() => {
            const cw = (i0 - from + 12) % 12 <= 6, a = cw ? from : i0, b = a + dist, [x1, y1] = pt(R0 - 10, a), [x2, y2] = pt(R0 - 10, b);
            return <path d={`M${x1},${y1} A${R0 - 10},${R0 - 10} 0 0 1 ${x2},${y2}`} fill="none" stroke={C.amber} strokeWidth={2.4} strokeDasharray="5 4" />;
          })()}
          <T x={CX} y={CY - 2} anchor="middle" size={20} bold color={C.sky}>{nameOf(tonic)}</T>
          <T x={CX} y={CY + 16} anchor="middle" size={10}>{chordSymbol(chords[6].root, chords[6].q)} = vii°</T>
        </svg>
        <div className="px-3 pb-3 flex flex-wrap items-center gap-2">
          <SoundButton on={pl.playing} onClick={() => play([1, 4, 5, 1])}>I IV V I</SoundButton>
          <SoundButton on={false} onClick={() => play([1, 2, 3, 4, 5, 6, 7, 1])}>{tx(t, "figMus_cirAll", "the seven chords in order")}</SoundButton>
          {loadStatus(t, pl.inst, pl.load) && <span className="text-[11px] font-mono text-[var(--text-muted)]">{loadStatus(t, pl.inst, pl.load)}</span>}
        </div>
      </div>
    </Figure>
  );
}
