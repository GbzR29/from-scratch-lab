"use client";

import { useState } from "react";
import { Volume2 } from "lucide-react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { C, Choice, Figure, useVisible } from "@/components/lesson/kit/figure";
import { VolumeSlider } from "@/components/lesson/kit/audio/VolumeSlider";
import { InstrumentChoice } from "@/components/lesson/kit/audio/useInstrument";
import { Practice, type StageApi } from "@/components/lesson/kit/practice/Practice";
import { ChoiceButtons } from "@/components/lesson/kit/practice/ChoiceButtons";
import { StackedNotes, TrebleStaff } from "./chordStaff";
import { CHORD_SIZES, chordOn, chordSymbol, fifth, invert, keyNo, nameOf, type ChordQ } from "./harmony";
import { chordName } from "./chordNames";
import { ChordArt } from "./practiceArt";
import { rnd, shuffle, usePlayer } from "./usePlayer";

// ── What this figure shows ────────────────────────────────────────────────────
// A practice round on chords. Hear: a chord sounds together and then note by
// note, name its quality. Read: a chord on the staff, choose its symbol; the
// options hold the other third, and the chord named after the wrong note (the
// bass of an inversion, taken for the root).

type Mode = "hear" | "read";
type Level = "a" | "b" | "c";
type CQ = { key: string; p: number; q: ChordQ; inv: number; options: string[]; right: number };

const HEAR: Record<Level, ChordQ[]> = { a: ["maj", "min"], b: ["maj", "min", "dim", "aug"], c: ["maj7", "dom7", "min7", "dim7"] };
const READ: Record<Level, ChordQ[]> = { a: ["maj", "min"], b: ["maj", "min", "dim"], c: ["maj7", "dom7", "min7", "hdim7"] };
const W = 460, S = 6, PAD = 14, dHi = 43, dLo = 24, H = (dHi - dLo) * S + 2 * PAD;
const yOf = (d: number) => PAD + (dHi - d) * S;

export function MusicChordQuizFigure({ t }: { t?: TrackTranslations }) {
  const [mode, setMode] = useState<Mode>("hear");
  const [level, setLevel] = useState<Level>("a");
  const [given, setGiven] = useState<{ q: string; i: number } | null>(null);
  const vis = useVisible<HTMLDivElement>();
  const pl = usePlayer(vis.on);

  const rootOf = (p: number) => { const r = fifth(p); return r.d > 31 ? { ...r, d: r.d - 7 } : r; };
  const notesOf = (c: CQ) => invert(chordOn(rootOf(c.p), c.q), c.inv);
  const play = (c: CQ) => { const ks = notesOf(c).map(keyNo); pl.play([ks, ...ks.map(k => [k]), ks], { gap: 0.55, hold: 0.9, velocity: 0.68 }); };

  const make = (avoid: string | null): CQ => {
    for (;;) {
      const p = rnd(9) - 3, pool = (mode === "hear" ? HEAR : READ)[level], q = pool[rnd(pool.length)];
      const inv = mode === "read" && level !== "a" ? rnd(3) : 0, key = `${mode}:${p}:${q}:${inv}`;
      if (key === avoid) continue;
      if (mode === "hear") return { key, p, q, inv, options: pool.map(x => chordName(t, x)), right: pool.indexOf(q) };
      const root = fifth(p), right = chordSymbol(root, q), other = pool[(pool.indexOf(q) + 1) % pool.length];
      const bass = invert(chordOn(root, q), inv || 1)[0];
      const wrong = [chordSymbol(root, other), chordSymbol(bass, q), chordSymbol(bass, other), chordSymbol(fifth(p + 1), q)].filter(x => x !== right);
      const options = shuffle([right, ...[...new Set(wrong)].slice(0, 3)]);
      return { key, p, q, inv, options, right: options.indexOf(right) };
    }
  };

  const stage = (c: CQ, { submit, feedback }: StageApi) => {
    const tone = feedback ? (feedback.ok ? C.green : C.red) : C.amber, notes = notesOf(c), n = CHORD_SIZES[c.q].length;
    return (
      <div className="px-3 pb-4">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none mx-auto" style={{ maxHeight: 200 }}>
          <TrebleStaff x0={70} x1={W - 70} yOf={yOf} s={S} />
          {(mode === "read" || feedback) && <StackedNotes notes={notes} x={240} yOf={yOf} s={S} filled
            colorOf={i => (feedback && (i + c.inv) % n === 0 ? tone : C.fg)} />}
        </svg>
        <ChoiceButtons options={c.options} right={c.right} picked={given?.q === c.key ? given.i : null} feedback={feedback}
          onPick={i => { if (feedback) return; setGiven({ q: c.key, i }); submit(i === c.right); }}
          extra={mode === "hear" ? <button type="button" onClick={() => play(c)} className="h-11 px-3 rounded-xl border-2 border-[var(--border)] flex items-center text-[var(--text-muted)] hover:text-[var(--text-main)]" aria-label={tx(t, "figMus_dqAgain", "hear it again")}><Volume2 size={18} /></button> : undefined} />
      </div>
    );
  };

  return (
    <Figure title={tx(t, "figMus_chqTitle", "Practice: chords")} head={<InstrumentChoice t={t} />} controls={<VolumeSlider t={t} />}
      note={tx(t, "figMus_chqNote", "Hearing: after the chord, its notes come one at a time, from the lowest. Listen to the first jump (4 half steps in major, 3 in minor), then to the last one. Reading: rearrange the notes in your head until they sit on neighbouring lines or neighbouring spaces, a snowman; the lowest one is then the root. If there is a gap of a fourth in the drawing, the root is the note above that gap.")}>
      <div ref={vis.ref}>
        <Practice<CQ> t={t} id={`music-chords-${mode}-${level}`} make={make} art={<ChordArt />} stage={stage}
          settings={<>
            <Choice value={mode} onChange={setMode} options={[["hear", tx(t, "figMus_chqHear", "name what you hear")], ["read", tx(t, "figMus_chqRead", "read the staff")]]} />
            <Choice value={level} onChange={setLevel} options={mode === "hear"
              ? [["a", tx(t, "figMus_chqA", "major or minor")], ["b", tx(t, "figMus_chqB", "all four triads")], ["c", tx(t, "figMus_chqC", "sevenths")]]
              : [["a", tx(t, "figMus_chqRa", "root position")], ["b", tx(t, "figMus_chqRb", "with inversions")], ["c", tx(t, "figMus_chqC", "sevenths")]]} />
          </>}
          prompt={() => (mode === "hear" ? tx(t, "figMus_chqWhich", "which chord was that?") : tx(t, "figMus_chqWhichRead", "which chord is written?"))}
          solution={c => `${chordSymbol(fifth(c.p), c.q)} (${chordName(t, c.q)}): ${chordOn(fifth(c.p), c.q).map(nameOf).join(" ")}`}
          onShow={c => { setGiven(null); if (mode === "hear") play(c); }}
          onAnswer={(c, ok) => { if (mode === "read" || !ok) play(c); }} />
      </div>
    </Figure>
  );
}
