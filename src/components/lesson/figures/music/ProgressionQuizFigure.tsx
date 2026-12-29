"use client";

import { useState } from "react";
import { Volume2 } from "lucide-react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { C, Choice, Figure, T, useVisible } from "@/components/lesson/kit/figure";
import { VolumeSlider } from "@/components/lesson/kit/audio/VolumeSlider";
import { InstrumentChoice } from "@/components/lesson/kit/audio/useInstrument";
import { Practice, type StageApi } from "@/components/lesson/kit/practice/Practice";
import { ChoiceButtons } from "@/components/lesson/kit/practice/ChoiceButtons";
import { bassOf, chordSymbol, fifth, keyChord, nameOf, voiceRun } from "./harmony";
import { ChordArt } from "./practiceArt";
import { rnd, shuffle, usePlayer } from "./usePlayer";

// ── What this figure shows ────────────────────────────────────────────────────
// A practice round on harmony. Hear: a phrase of four chords, name the cadence
// that ends it (perfect V–I, half …–V, plagal IV–I, deceptive V–vi). Name: the
// chord on a degree of a key ("vi in D major").

type Mode = "hear" | "name";
type Level = "a" | "b" | "c";
type Cadence = "perfect" | "half" | "plagal" | "deceptive";
type PQ = { key: string; p: number; degs: number[]; cad: Cadence | null; options: string[]; right: number };

const PHRASES: Record<Cadence, number[][]> = {
  perfect: [[1, 4, 5, 1], [1, 2, 5, 1], [1, 6, 5, 1]], half: [[1, 6, 4, 5], [1, 4, 1, 5], [1, 3, 4, 5]],
  plagal: [[1, 5, 4, 1], [1, 6, 4, 1], [1, 3, 4, 1]], deceptive: [[1, 4, 5, 6], [1, 2, 5, 6], [1, 3, 5, 6]],
};
const CADS: Record<Level, Cadence[]> = { a: ["perfect", "half"], b: ["perfect", "half", "plagal"], c: ["perfect", "half", "plagal", "deceptive"] };
const MAX: Record<Level, number> = { a: 1, b: 3, c: 5 };
const W = 460, H = 74;

export function MusicProgressionQuizFigure({ t }: { t?: TrackTranslations }) {
  const [mode, setMode] = useState<Mode>("hear");
  const [level, setLevel] = useState<Level>("a");
  const [given, setGiven] = useState<{ q: string; i: number } | null>(null);
  const vis = useVisible<HTMLDivElement>();
  const pl = usePlayer(vis.on);

  const cadName = (c: Cadence) => ({
    perfect: tx(t, "figMus_prqPerfect", "perfect (V–I)"), half: tx(t, "figMus_prqHalf", "half (ends on V)"),
    plagal: tx(t, "figMus_prqPlagal", "plagal (IV–I)"), deceptive: tx(t, "figMus_prqDeceptive", "deceptive (V–vi)"),
  })[c];
  const chordsOf = (q: PQ) => q.degs.map(k => keyChord(fifth(q.p), "major", k));
  const symbol = (p: number, k: number) => { const c = keyChord(fifth(p), "major", k); return chordSymbol(c.root, c.q); };
  const play = (q: PQ) => {
    const cs = mode === "name" ? [1, q.degs[0]].map(k => keyChord(fifth(q.p), "major", k)) : chordsOf(q), vs = voiceRun(cs, true);
    pl.play(cs.map((c, i) => [bassOf(c), ...vs[i]]), { gap: 0.85, hold: 1.05, velocity: 0.62 });
  };

  const make = (avoid: string | null): PQ => {
    for (;;) {
      if (mode === "hear") {
        const pool = CADS[level], cad = pool[rnd(pool.length)], degs = PHRASES[cad][rnd(3)], p = rnd(7) - 3, key = `h:${p}:${degs.join("")}`;
        if (key === avoid) continue;
        return { key, p, degs, cad, options: pool.map(cadName), right: pool.indexOf(cad) };
      }
      const p = rnd(2 * MAX[level] + 1) - MAX[level], k = 2 + rnd(level === "a" ? 5 : 6), key = `n:${p}:${k}`;
      if (key === avoid) continue;
      const right = symbol(p, k), root = keyChord(fifth(p), "major", k).root;
      // the slips: the right root with the other third, and the neighbouring degrees
      const flip = nameOf(root) + (k === 7 ? "m" : right.endsWith("m") ? "" : "m");
      const options = shuffle([right, flip, ...shuffle([2, 3, 4, 5, 6].filter(x => x !== k)).slice(0, 2).map(x => symbol(p, x))]);
      return { key, p, degs: [k], cad: null, options, right: options.indexOf(right) };
    }
  };

  const stage = (q: PQ, { submit, feedback }: StageApi) => {
    const chords = chordsOf(q), n = chords.length, bw = 92, x = (i: number) => W / 2 + (i - (n - 1) / 2) * (bw + 8);
    return (
      <div className="px-3 pb-4">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none mx-auto" style={{ maxHeight: 120 }}>
          {chords.map((c, i) => {
            const open = !!feedback, on = pl.step === i && mode === "hear";
            return (
              <g key={i}>
                <rect x={x(i) - bw / 2} y={6} width={bw} height={62} rx={10} fill={on ? C.amber : C.sky} fillOpacity={on ? 0.3 : 0.1} stroke={on ? C.amber : C.axis} strokeWidth={1.5} />
                <T x={x(i)} y={37} anchor="middle" size={20} bold color={C.fg}>{mode === "name" || open ? c.numeral : "?"}</T>
                {open && <T x={x(i)} y={57} anchor="middle" size={12} color={C.sky}>{chordSymbol(c.root, c.q)}</T>}
              </g>
            );
          })}
        </svg>
        <ChoiceButtons options={q.options} right={q.right} picked={given?.q === q.key ? given.i : null} feedback={feedback}
          onPick={i => { if (feedback) return; setGiven({ q: q.key, i }); submit(i === q.right); }}
          extra={mode === "hear" ? <button type="button" onClick={() => play(q)} className="h-11 px-3 rounded-xl border-2 border-[var(--border)] flex items-center text-[var(--text-muted)] hover:text-[var(--text-main)]" aria-label={tx(t, "figMus_dqAgain", "hear it again")}><Volume2 size={18} /></button> : undefined} />
      </div>
    );
  };

  const keyName = (q: PQ) => `${nameOf(fifth(q.p))} ${tx(t, "figMus_sbMajor", "major")}`;
  return (
    <Figure title={tx(t, "figMus_prqTitle", "Practice: cadences and degrees")} head={<InstrumentChoice t={t} />} controls={<VolumeSlider t={t} />}
      note={tx(t, "figMus_prqNote", "Hearing: the first chord is always the tonic, so keep it in your ear. First ask whether the end feels finished. If it hangs in the air, it is a half cadence; if it arrives home, listen to the chord before: V leans hard into I, IV settles gently. If it seemed about to arrive and turned aside, to a minor chord, it is deceptive. Naming: find the root by counting letters in the key, then the quality by degree: I, IV and V are major, ii, iii and vi minor, vii° diminished.")}>
      <div ref={vis.ref}>
        <Practice<PQ> t={t} id={`music-harmony-${mode}-${level}`} make={make} art={<ChordArt />} stage={stage}
          settings={<>
            <Choice value={mode} onChange={setMode} options={[["hear", tx(t, "figMus_prqHear", "hear the cadence")], ["name", tx(t, "figMus_prqName", "name the chord")]]} />
            <Choice value={level} onChange={setLevel} options={mode === "hear"
              ? [["a", tx(t, "figMus_prqA", "perfect or half")], ["b", tx(t, "figMus_prqB", "+ plagal")], ["c", tx(t, "figMus_prqC", "+ deceptive")]]
              : [["a", tx(t, "figMus_mdq1", "up to 1 sign")], ["b", tx(t, "figMus_mdq3", "up to 3")], ["c", tx(t, "figMus_prq5", "up to 5")]]} />
          </>}
          prompt={q => (mode === "hear" ? tx(t, "figMus_prqWhich", "how does the phrase end?") : `${keyChord(fifth(q.p), "major", q.degs[0]).numeral} ${tx(t, "figMus_prqIn", "in")} ${keyName(q)}: ${tx(t, "figMus_prqChord", "which chord?")}`)}
          solution={q => (q.cad ? `${cadName(q.cad)}: ${chordsOf(q).map(c => c.numeral).join(" ")}` : symbol(q.p, q.degs[0]))}
          onShow={q => { setGiven(null); if (mode === "hear") play(q); }}
          onAnswer={(q, ok) => { if (mode === "name" || !ok) play(q); }} />
      </div>
    </Figure>
  );
}
