"use client";

import { useCallback, useState } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { Btn, C, Choice, Figure, Readout, Row, T, useVisible } from "@/components/lesson/kit/figure";
import { startAudio } from "@/components/lesson/kit/audio/context";
import { VolumeSlider } from "@/components/lesson/kit/audio/VolumeSlider";
import { SoundButton } from "@/components/lesson/kit/audio/SoundButton";
import { notesReady, playNote } from "@/components/lesson/kit/audio/instrument";
import { InstrumentChoice, loadStatus, useNotes } from "@/components/lesson/kit/audio/useInstrument";
import { useVoices } from "@/components/lesson/kit/audio/useVoices";
import { NoteSurface } from "@/components/lesson/kit/audio/NoteSurface";
import { pitchClass } from "@/components/lesson/kit/audio/notes";
import { fifth, fifthOf, keyNo, nameOf, pentaScale, type PentaId } from "./harmony";
import { usePulseLoop, type Hit } from "./usePulseLoop";
import { usePlayer } from "./usePlayer";

// ── What this figure shows ────────────────────────────────────────────────────
// The five-note scales. On the line of fifths a pentatonic is five neighbours:
// the seven of the major scale without the two at the ends, the pair that made
// its half steps. The keys of the scale are lit on the instrument, over a slow
// bass and drum loop on the tonic, so the reader can improvise: any lit note
// fits.

const W = 600, H = 92, CELL = 44, Y = 34;
const LO = 57, HI = 84;                                     // A3 … C6
const KEYS = [-3, -2, -1, 0, 1, 2, 3, 4, 6];

export function MusicPentatonicFigure({ t }: { t?: TrackTranslations }) {
  const [id, setId] = useState<PentaId>("minor");
  const [p, setP] = useState(3);
  const [pressed, setPressed] = useState<ReadonlySet<number>>(new Set());
  const vis = useVisible<HTMLDivElement>();
  const { ensure } = useNotes();
  const voices = useVoices(vis.on);
  const pl = usePlayer(vis.on);

  const raw = fifth(p), tonic = raw.d > 32 ? { ...raw, d: raw.d - 7 } : raw;
  const scale = pentaScale(id, tonic), keys = scale.map(keyNo), pcs = new Set(keys.map(pitchClass));
  const home = keys[0], bass = home - 12 < 45 ? home - 12 : home - 24;
  const colorOf = (m: number) => pitchClass(m) === pitchClass(home) ? C.sky : id === "blues" && pitchClass(m) === pitchClass(home + 6) ? C.purple : C.green;

  // the backing: root and fifth in the bass, a light beat
  const pulses = Array.from({ length: 8 }, (_, i): Hit[] => {
    const hits: Hit[] = [{ drum: "hat", level: 0.18 }];
    if (i === 0 || i === 5) hits.push({ drum: "kick", level: 0.6 });
    if (i === 2 || i === 6) hits.push({ drum: "snare", level: 0.3 });
    if (i % 4 === 0) hits.push({ note: bass, vel: 0.7, ring: 0.9 });
    if (i === 3 || i === 7) hits.push({ note: bass + 7, vel: 0.55, ring: 0.4 });
    return hits;
  });
  const loop = usePulseLoop(vis.on, { pulses, spp: 0.34 });

  const down = useCallback((m: number) => {
    startAudio();
    setPressed(s => new Set(s).add(m));
    const go = () => voices.start(m, playNote(m));
    if (notesReady()) go(); else ensure().then(go, () => {});
  }, [ensure, voices]);
  const up = useCallback((m: number) => {
    setPressed(s => { const n = new Set(s); n.delete(m); return n; });
    voices.release(m);
  }, [voices]);

  const places = scale.slice(0, -1).map(fifthOf), parent = id === "major" ? p : p - 3;   // the major key it is cut from
  const cx = (q: number) => W / 2 + (q - parent - 2) * CELL;
  const inPenta = (q: number) => places.includes(q);
  const lit = pl.step === null ? null : keys[pl.step];

  return (
    <Figure title={tx(t, "figMus_penTitle", "Five notes that always fit")}
      head={<InstrumentChoice t={t} onChange={() => { if (loop.running) loop.prepareNotes(); }} />}
      controls={<>
        <Row>
          <Choice value={id} onChange={setId} options={[
            ["major", tx(t, "figMus_penMajor", "major pentatonic")], ["minor", tx(t, "figMus_penMinor", "minor pentatonic")], ["blues", tx(t, "figMus_penBlues", "blues scale")],
          ]} />
        </Row>
        <Row>
          <span className="text-[10px] font-mono text-[var(--text-muted)]">{tx(t, "figMus_sbTonic", "tonic")}</span>
          {KEYS.map(k => <Btn key={k} active={k === p} onClick={() => setP(k)}>{nameOf(fifth(k))}</Btn>)}
        </Row>
        <Row>
          <Readout color={C.green}>{scale.slice(0, -1).map(nameOf).join(" ")}</Readout>
          <Readout>{tx(t, "figMus_penLeft", "left out of")} {nameOf(fifth(parent))} {tx(t, "figMus_sbMajor", "major")}: {nameOf(fifth(parent - 1))}, {nameOf(fifth(parent + 5))}</Readout>
        </Row>
        <VolumeSlider t={t} />
      </>}
      note={tx(t, "figMus_penNote", "The two notes left out (red) are the ends of the major key's frame on the line of fifths, and together they form its only tritone. Without them no two notes of the scale are a half step apart. Start the backing and play only lit notes, in any order: nothing clashes. Then play one unlit note and hear the difference. In the blues scale, the purple note is meant to be passed through, not rested on. Choose the major pentatonic on F♯ to see it land on the five black keys.")}>
      <div ref={vis.ref}>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none">
          <T x={12} y={14} size={9}>{tx(t, "figMus_penLine", "line of fifths: the major key's seven notes, and the five that stay")}</T>
          <rect x={cx(parent - 1) - CELL / 2 + 1} y={Y - 8} width={7 * CELL - 2} height={42} rx={8} fill="none" stroke={C.muted} strokeDasharray="4 3" />
          {Array.from({ length: 13 }, (_, i) => parent - 4 + i).map(q => {
            const kept = inPenta(q), cut = !kept && q >= parent - 1 && q <= parent + 5, col = q === p ? C.sky : id === "blues" && q === p - 6 ? C.purple : C.green;
            return (
              <g key={q}>
                {kept && <circle cx={cx(q)} cy={Y + 13} r={16} fill={col} fillOpacity={q === p ? 1 : 0.2} stroke={col} strokeWidth={1.6} />}
                <T x={cx(q)} y={Y + 18} anchor="middle" size={13} bold={kept || cut} color={q === p ? "#fff" : cut ? C.red : kept ? C.fg : C.muted}>{nameOf(fifth(q))}</T>
                {cut && <line x1={cx(q) - 12} x2={cx(q) + 12} y1={Y + 23} y2={Y + 3} stroke={C.red} strokeWidth={1.6} />}
              </g>
            );
          })}
        </svg>
        <div className="px-3 pb-3 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <SoundButton on={loop.running} onClick={() => loop.toggle(false, true)}>{loop.running ? tx(t, "figMus_stop", "stop") : tx(t, "figMus_penBacking", "start the backing")}</SoundButton>
            <SoundButton on={pl.playing} onClick={() => pl.play(keys.map(m => [m]))}>{tx(t, "figMus_penPlay", "play the scale")}</SoundButton>
          </div>
          <NoteSurface t={t} lo={LO} hi={HI} pressed={pressed} onDown={down} onUp={up} labels="c"
            keyColor={m => (pressed.has(m) || m === lit ? C.amber : pcs.has(pitchClass(m)) ? colorOf(m) : null)}
            ariaLabel={tx(t, "figMus_penAria", "piano keyboard with the notes of the scale lit")}
            guitarAriaLabel={tx(t, "figMus_penNeckAria", "guitar neck with the notes of the scale lit")} />
          {loadStatus(t, pl.inst, pl.load) && <span className="text-[11px] font-mono text-[var(--text-muted)]">{loadStatus(t, pl.inst, pl.load)}</span>}
        </div>
      </div>
    </Figure>
  );
}
