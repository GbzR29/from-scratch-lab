"use client";

import { useMemo, useState } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { C, Choice, Figure, Readout, Row, Slider, T, useVisible } from "@/components/lesson/kit/figure";
import { VolumeSlider } from "@/components/lesson/kit/audio/VolumeSlider";
import { SoundButton } from "@/components/lesson/kit/audio/SoundButton";
import { InstrumentChoice, loadStatus } from "@/components/lesson/kit/audio/useInstrument";
import { FORMS, above, bassOf, chordOn, keyChord, voiceRun, type FormId } from "./harmony";
import { C_TONIC } from "./melodyParts";
import { usePulseLoop, type Hit } from "./usePulseLoop";

// ── What this figure shows ────────────────────────────────────────────────────
// Three song forms as maps: one cell per bar with its chord, sections in
// colours that repeat when the music does. The backing plays from any bar the
// reader clicks: bass, chords and drums, fuller in a chorus.

const PER_ROW: Record<FormId, number> = { blues: 4, aaba: 8, song: 8 };
const W = 600, X0 = 86, RH = 38;
const COLOR: Record<string, string> = { a: C.sky, a2: C.sky, b: C.amber, verse: C.sky, chorus: C.amber, bridge: C.purple };

/** The chord of a bar. In the blues every chord is a dominant seventh, whatever the scale says. */
const barChord = (deg: number, blues: boolean) => {
  if (!blues) return keyChord(C_TONIC, "major", deg);
  const root = above(C_TONIC, deg - 1, [0, 2, 4, 5, 7, 9, 11][deg - 1]);
  return { root, notes: chordOn(root, "dom7"), numeral: { 1: "I7", 4: "IV7", 5: "V7" }[deg] ?? "" };
};

export function MusicFormFigure({ t }: { t?: TrackTranslations }) {
  const [id, setId] = useState<FormId>("blues");
  const [from, setFrom] = useState(0);
  const [bpm, setBpm] = useState(112);
  const vis = useVisible<HTMLDivElement>();
  const form = FORMS[id], spp = 30 / bpm;

  const bars = useMemo(() => {
    const flat = FORMS[id].sections.flatMap((s, k) => s.bars.map((deg, i) => ({ deg, k, i, kind: s.kind })));
    const cs = flat.map(b => barChord(b.deg, id === "blues")), vs = voiceRun(cs, true);
    return flat.map((b, n) => ({ ...b, chord: cs[n], voices: vs[n] }));
  }, [id]);

  // eight eighths per bar, starting at the clicked bar and wrapping round
  const pulses = useMemo(() => Array.from({ length: bars.length * 8 }, (_, q): Hit[] => {
    const b = bars[(from + Math.floor(q / 8)) % bars.length], e = q % 8, full = b.kind === "chorus" || b.kind === "b" || id === "blues";
    const hits: Hit[] = [], s = 30 / bpm;
    if (e % 2 === 0 || full) hits.push({ drum: "hat", level: e % 2 ? 0.1 : 0.17 });
    if (e === 0 || e === 4) hits.push({ drum: "kick", level: 0.55 });
    if (e === 2 || e === 6) hits.push({ drum: "snare", level: full ? 0.38 : 0.2 });
    if (e === 0 || e === 4) hits.push({ note: bassOf(b.chord), vel: 0.72, ring: 3.6 * s });
    if (e === 0 || (full && (e === 3 || e === 6))) hits.push(...b.voices.map(m => ({ note: m, vel: e ? 0.42 : 0.54, ring: (full ? 2.6 : 7) * s })));
    return hits;
  }), [bars, from, bpm, id]);
  const loop = usePulseLoop(vis.on, { pulses, spp });
  const now = loop.pulse === null ? null : (from + Math.floor(loop.pulse / 8)) % bars.length;

  const per = PER_ROW[id], rows = Math.ceil(bars.length / per), cw = (W - X0 - 8) / per, H = rows * RH + 10;
  const secName = (s: string) => ({ verse: tx(t, "figMus_frmVerse", "verse"), chorus: tx(t, "figMus_frmChorus", "chorus"), bridge: tx(t, "figMus_frmBridge", "bridge") } as Record<string, string>)[s] ?? s;
  const status = loadStatus(t, loop.inst, loop.notesLoad);
  const cur = bars[now ?? from];

  return (
    <Figure title={tx(t, "figMus_frmTitle", "Maps of three song forms")}
      head={<InstrumentChoice t={t} onChange={() => { if (loop.running) loop.prepareNotes(); }} />}
      controls={<>
        <Row>
          <Choice value={id} onChange={v => { setId(v); setFrom(0); if (loop.running) loop.toggle(false, true); }} options={[
            ["blues", tx(t, "figMus_frmBlues", "12-bar blues")], ["aaba", "AABA"], ["song", tx(t, "figMus_frmSong", "verse and chorus")],
          ]} />
        </Row>
        <Slider label={tx(t, "figMus_meBpm", "tempo (BPM)")} value={bpm} min={70} max={180} step={1} onChange={setBpm} fmt={v => `${v} BPM`} width="w-28" />
        <Row>
          <Readout color={COLOR[cur.kind]}>{secName(form.sections[cur.k].name)} · {tx(t, "figMus_frmBar", "bar")} {cur.i + 1} / {form.sections[cur.k].bars.length}</Readout>
          <Readout>{bars.length} {tx(t, "figMus_frmBars", "bars")} × 4 × 60 / {bpm} = {Math.round(bars.length * 240 / bpm)} s</Readout>
        </Row>
        <VolumeSlider t={t} />
      </>}
      note={tx(t, "figMus_frmNote", "Each cell is a bar; equal colours are equal music. Click any bar to start there. In the blues, sing or hum a line over the first four bars, repeat it over the next four (the chord under it changes to IV, the line does not have to), and answer it in the last four. In AABA, notice how the bridge avoids starting on I, so that the return of A feels like coming home. In verse and chorus, the chorus is the part whose words and tune stay the same each time.")}>
      <div ref={vis.ref}>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none">
          {bars.map((b, n) => {
            const x = X0 + (n % per) * cw, y = 5 + Math.floor(n / per) * RH, on = now === n, col = COLOR[b.kind];
            return (
              <g key={n} onClick={() => { setFrom(n); if (loop.running) loop.toggle(false, true); }} style={{ cursor: "pointer" }}>
                {b.i === 0 && <T x={X0 - 10} y={y + RH / 2 + 3} anchor="end" size={12} bold color={col}>{secName(form.sections[b.k].name)}</T>}
                <rect x={x + 1.5} y={y + 1.5} width={cw - 3} height={RH - 5} rx={5} fill={col} fillOpacity={on ? 0.6 : 0.16} stroke={from === n && now === null ? col : "none"} strokeWidth={2} />
                <T x={x + cw / 2} y={y + RH / 2 + 4} anchor="middle" size={14} bold color={C.fg}>{b.chord.numeral}</T>
              </g>
            );
          })}
        </svg>
        <div className="px-3 pb-3 flex flex-wrap items-center gap-2">
          <SoundButton on={loop.running} onClick={() => loop.toggle(false, true)}>{loop.running ? tx(t, "figMus_stop", "stop") : `${tx(t, "figMus_frmPlay", "play from bar")} ${from + 1}`}</SoundButton>
          {status && <span className="text-[11px] font-mono text-[var(--text-muted)]">{status}</span>}
        </div>
      </div>
    </Figure>
  );
}
