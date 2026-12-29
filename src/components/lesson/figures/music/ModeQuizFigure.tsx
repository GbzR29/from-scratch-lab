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
import { TrebleStaff, WrittenNote } from "./chordStaff";
import { MODES, fifth, keyNo, modeOf, modeScale, modeSignature, modeSizes, nameOf, type ModeId } from "./harmony";
import { modeName } from "./modeNames";
import { ScaleArt } from "./practiceArt";
import { rnd, shuffle, usePlayer } from "./usePlayer";

// ── What this figure shows ────────────────────────────────────────────────────
// A practice round on the modes. Hear: a mode plays over its tonic, name it
// (levels: the major family, the minor family, all seven). Parent: "D Dorian
// has the notes of which major key?", with the slips as options: the key on
// the same tonic, and a fifth off either way.

type Mode = "hear" | "parent";
type Level = "a" | "b" | "c";
type MQ = { key: string; id: ModeId; r: number; options: string[]; right: number };

const POOL: Record<Level, ModeId[]> = {
  a: ["ionian", "lydian", "mixolydian"], b: ["aeolian", "dorian", "phrygian"],
  c: ["ionian", "lydian", "mixolydian", "aeolian", "dorian", "phrygian", "locrian"],
};
const MAX: Record<Level, number> = { a: 1, b: 3, c: 6 };    // signs in the parent key
const W = 460, S = 6, PAD = 18, dHi = 42, dLo = 26, H = (dHi - dLo) * S + 2 * PAD;
const yOf = (d: number) => PAD + (dHi - d) * S;
const MAJOR = modeSizes("ionian");

export function MusicModeQuizFigure({ t }: { t?: TrackTranslations }) {
  const [mode, setMode] = useState<Mode>("hear");
  const [level, setLevel] = useState<Level>("a");
  const [given, setGiven] = useState<{ q: string; i: number } | null>(null);
  const vis = useVisible<HTMLDivElement>();
  const pl = usePlayer(vis.on);

  const scaleOf = (q: MQ) => { const n = fifth(q.r); return modeScale(q.id, n.d > 31 ? { ...n, d: n.d - 7 } : n); };
  const play = (q: MQ) => {
    const keys = scaleOf(q).map(keyNo);
    pl.play(keys.map((m, i) => (i % 2 === 0 ? [m, keys[0] - 12] : [m])), { gap: 0.38, hold: 0.65 });
  };
  const major = (p: number) => `${nameOf(fifth(p))} ${tx(t, "figMus_sbMajor", "major")}`;

  const make = (avoid: string | null): MQ => {
    for (;;) {
      if (mode === "hear") {
        const pool = POOL[level], id = pool[rnd(pool.length)], r = rnd(6) - 1, key = `h:${id}:${r}`;
        if (key === avoid) continue;
        const ids = pool.length <= 4 ? pool : MODES.map(m => m.id).filter(m => m === id || shown(id).includes(m));
        return { key, id, r, options: ids.map(m => modeName(t, m)), right: ids.indexOf(id) };
      }
      const m = MODES[1 + rnd(6)], p = rnd(2 * MAX[level] + 1) - MAX[level], r = p + m.f, key = `p:${m.id}:${p}`;
      if (key === avoid) continue;
      const wrong = shuffle([...new Set([r, p + 1, p - 1, p + 2])].filter(x => x !== p && Math.abs(x) <= 7)).slice(0, 3);
      const options = shuffle([p, ...wrong]);
      return { key, id: m.id, r, options: options.map(major), right: options.indexOf(p) };
    }
  };

  const stage = (q: MQ, { submit, feedback }: StageApi) => {
    const tone = feedback ? (feedback.ok ? C.green : C.red) : C.sky, scale = scaleOf(q), sizes = modeSizes(q.id);
    const show = mode === "parent" || feedback;
    return (
      <div className="px-3 pb-4">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none mx-auto" style={{ maxHeight: 190 }}>
          <TrebleStaff x0={16} x1={W - 12} yOf={yOf} s={S} />
          {show && scale.map((n, k) => (mode === "parent" && !feedback && k > 0 ? null :
            <WrittenNote key={k} n={n} x={90 + k * 47} yOf={yOf} s={S} filled={k % 7 === 0}
              color={k % 7 === 0 ? tone : sizes[k] !== MAJOR[k] ? C.purple : C.fg} />))}
        </svg>
        <ChoiceButtons options={q.options} right={q.right} picked={given?.q === q.key ? given.i : null} feedback={feedback}
          onPick={i => { if (feedback) return; setGiven({ q: q.key, i }); submit(i === q.right); }}
          extra={mode === "hear" ? <button type="button" onClick={() => play(q)} className="h-11 px-3 rounded-xl border-2 border-[var(--border)] flex items-center text-[var(--text-muted)] hover:text-[var(--text-main)]" aria-label={tx(t, "figMus_dqAgain", "hear it again")}><Volume2 size={18} /></button> : undefined} />
      </div>
    );
  };

  const full = (q: MQ) => `${nameOf(fifth(q.r))} ${modeName(t, q.id)}`;
  return (
    <Figure title={tx(t, "figMus_mdqTitle", "Practice: the modes")} head={<InstrumentChoice t={t} />} controls={<VolumeSlider t={t} />}
      note={tx(t, "figMus_mdqNote", "Hearing: the third comes first, major or minor. In the major family, a raised 4th is Lydian and a lowered 7th is Mixolydian. In the minor family, a half step right at the start is Phrygian, and a major 6th is Dorian. Major keys: count which degree of the major scale the mode starts on (Dorian 2, Phrygian 3, Lydian 4, Mixolydian 5, Aeolian 6, Locrian 7) and go down that many letters.")}>
      <div ref={vis.ref}>
        <Practice<MQ> t={t} id={`music-modes-${mode}-${level}`} make={make} art={<ScaleArt />} stage={stage}
          settings={<>
            <Choice value={mode} onChange={setMode} options={[["hear", tx(t, "figMus_mdqHear", "name what you hear")], ["parent", tx(t, "figMus_mdqParent", "find the major key")]]} />
            <Choice value={level} onChange={setLevel} options={mode === "hear"
              ? [["a", tx(t, "figMus_mdqA", "major family")], ["b", tx(t, "figMus_mdqB", "minor family")], ["c", tx(t, "figMus_mdqC", "all seven")]]
              : [["a", tx(t, "figMus_mdq1", "up to 1 sign")], ["b", tx(t, "figMus_mdq3", "up to 3")], ["c", tx(t, "figMus_mdq6", "up to 6")]]} />
          </>}
          prompt={q => (mode === "hear" ? tx(t, "figMus_mdqWhich", "which mode was that?") : `${full(q)}: ${tx(t, "figMus_mdqWhichKey", "same notes as which major key?")}`)}
          solution={q => (mode === "hear" ? full(q) : `${major(modeSignature(q.id, q.r))} (${tx(t, "figMus_mdqDegree", "degree")} ${modeOf(q.id).degree})`)}
          onShow={q => { setGiven(null); if (mode === "hear") play(q); }}
          onAnswer={(q, ok) => { if (mode === "parent" || !ok) play(q); }} />
      </div>
    </Figure>
  );
}

/** Up to three other modes to offer beside `id`: its neighbours in brightness, the easiest to mix up. */
function shown(id: ModeId): ModeId[] {
  const f = (m: ModeId) => modeOf(m).f;
  return MODES.map(m => m.id).filter(m => m !== id).sort((a, b) => Math.abs(f(a) - f(id)) - Math.abs(f(b) - f(id))).slice(0, 3);
}
