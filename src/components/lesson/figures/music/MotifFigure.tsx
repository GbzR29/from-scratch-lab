"use client";

import { useState } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { C, Choice, Figure, Row, T, useVisible } from "@/components/lesson/kit/figure";
import { VolumeSlider } from "@/components/lesson/kit/audio/VolumeSlider";
import { SoundButton } from "@/components/lesson/kit/audio/SoundButton";
import { InstrumentChoice, loadStatus } from "@/components/lesson/kit/audio/useInstrument";
import { majorStep, transform, type MotifMove, type Tone } from "./harmony";
import { MelodyBars } from "./melodyParts";
import { usePulseLoop, type Hit } from "./usePulseLoop";

// ── What this figure shows ────────────────────────────────────────────────────
// A phrase grown from a few notes. A short motif, then three slots, each made
// from the slot before it by one move: repeat, a step up or down (a sequence),
// upside down, backwards, twice as slow.

type MotifId = "fate" | "arch" | "fall";
const MOTIFS: Record<MotifId, Tone[]> = {
  fate: [{ x: 4, beats: 0.5 }, { x: 4, beats: 0.5 }, { x: 4, beats: 0.5 }, { x: 2, beats: 1.5 }],
  arch: [{ x: 0, beats: 0.5 }, { x: 1, beats: 0.5 }, { x: 2, beats: 1 }, { x: 0, beats: 1 }],
  fall: [{ x: 4, beats: 1.5 }, { x: 3, beats: 0.5 }, { x: 2, beats: 1 }],
};
const SPP = 0.24, W = 600, X0 = 12, COLORS = [C.sky, C.amber, C.green, C.purple], H = 210, Y0 = 34;

export function MusicMotifFigure({ t }: { t?: TrackTranslations }) {
  const [id, setId] = useState<MotifId>("fate");
  const [moves, setMoves] = useState<MotifMove[]>(["down", "invert", "augment"]);
  const vis = useVisible<HTMLDivElement>();

  const slots = moves.reduce<Tone[][]>((acc, m) => [...acc, transform(acc[acc.length - 1], m)], [MOTIFS[id]]);
  const notes = slots.flat(), beats = notes.reduce((s, n) => s + n.beats, 0);
  const pulses: Hit[][] = Array.from({ length: beats * 2 + 2 }, () => []);
  const starts = notes.map((_, i) => notes.slice(0, i).reduce((s, n) => s + n.beats, 0));
  notes.forEach((n, i) => pulses[starts[i] * 2].push({ note: majorStep(67, n.x), vel: 0.82, ring: n.beats * 2 * SPP * 0.95 }));
  const loop = usePulseLoop(vis.on, { pulses, spp: SPP });
  const lit = loop.pulse === null || loop.pulse >= beats * 2 ? null : starts.reduce((b, s, i) => (s * 2 <= loop.pulse! ? i : b), 0);

  const xs = notes.map(n => n.x), hi = Math.max(...xs), lo = Math.min(...xs);
  const bw = (W - 2 * X0) / beats, row = Math.min(18, (H - Y0 - 24) / Math.max(1, hi - lo)), yOf = (x: number) => Y0 + 14 + (hi - x) * row;
  const slotOf = notes.map((_, i) => { let k = 0, n = i; while (n >= slots[k].length) { n -= slots[k].length; k++; } return k; });
  const edge = (k: number) => X0 + bw * slots.slice(0, k).flat().reduce((s, n) => s + n.beats, 0);
  const moveName = (m: MotifMove) => ({
    repeat: tx(t, "figMus_mtfRepeat", "repeat"), up: tx(t, "figMus_mtfUp", "a step up"), down: tx(t, "figMus_mtfDown", "a step down"),
    invert: tx(t, "figMus_mtfInvert", "upside down"), retro: tx(t, "figMus_mtfRetro", "backwards"), augment: tx(t, "figMus_mtfAugment", "twice as slow"),
  })[m];
  const status = loadStatus(t, loop.inst, loop.notesLoad);

  return (
    <Figure title={tx(t, "figMus_mtfTitle", "One motif, a whole phrase")}
      head={<InstrumentChoice t={t} onChange={() => { if (loop.running) loop.prepareNotes(); }} />}
      controls={<>
        <Row>
          <span className="text-[10px] font-mono text-[var(--text-muted)]">{tx(t, "figMus_mtfMotif", "motif")}</span>
          <Choice value={id} onChange={setId} options={[["fate", tx(t, "figMus_mtfFate", "short short short long")], ["arch", tx(t, "figMus_mtfArch", "arch")], ["fall", tx(t, "figMus_mtfFall", "falling")]]} />
        </Row>
        {moves.map((m, i) => (
          <Row key={i}>
            <span className="text-[10px] font-mono" style={{ color: COLORS[i + 1] }}>{i + 1} → {i + 2}</span>
            <Choice value={m} onChange={v => setMoves(ms => ms.map((o, k) => (k === i ? v : o)))}
              options={(["repeat", "up", "down", "invert", "retro", "augment"] as MotifMove[]).map(x => [x, moveName(x)] as const)} />
          </Row>
        ))}
        <VolumeSlider t={t} />
      </>}
      note={tx(t, "figMus_mtfNote", "The blue block is the motif; each block after it is made from the one before. Set all three moves to \"a step down\" and you get a sequence, the commonest way to stretch an idea. Turn it upside down and the shape is mirrored; play it backwards and it is much harder to recognise. The rhythm is what the ear holds on to best: the first motif has the rhythm of the opening of Beethoven's Fifth, and it survives almost anything you do to its notes.")}>
      <div ref={vis.ref}>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none">
          {slots.map((_, k) => (
            <g key={k}>
              <rect x={edge(k) + 1} y={4} width={edge(k + 1) - edge(k) - 2} height={H - 10} rx={8} fill={COLORS[k]} fillOpacity={0.08} />
              <T x={(edge(k) + edge(k + 1)) / 2} y={20} anchor="middle" size={11} bold color={COLORS[k]}>{k === 0 ? tx(t, "figMus_mtfMotif", "motif") : moveName(moves[k - 1])}</T>
            </g>
          ))}
          <MelodyBars notes={notes} x0={X0} bw={bw} yOf={yOf} h={Math.min(15, row + 4)} colorOf={i => COLORS[slotOf[i]]} lit={lit} />
        </svg>
        <div className="px-3 pb-3 flex flex-wrap items-center gap-2">
          <SoundButton on={loop.running} onClick={() => loop.toggle(false, true)}>{loop.running ? tx(t, "figMus_stop", "stop") : tx(t, "figMus_mtfPlay", "play the phrase")}</SoundButton>
          {status && <span className="text-[11px] font-mono text-[var(--text-muted)]">{status}</span>}
        </div>
      </div>
    </Figure>
  );
}
