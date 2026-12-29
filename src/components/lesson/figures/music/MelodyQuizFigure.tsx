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
import { TrebleStaff, WrittenNote } from "./chordStaff";
import { bassOf, chordSymbol, keyChord, majorStep, noteRole, voiceRun, type NoteRole } from "./harmony";
import { C_TONIC, roleName } from "./melodyParts";
import { ChordArt } from "./practiceArt";
import { rnd, usePlayer } from "./usePlayer";

// ── What this figure shows ────────────────────────────────────────────────────
// A practice round on melody, in C major. Role: three notes over a chord, what
// is the middle one? Ending: a short phrase plays, is it a question (it stops
// away from the tonic) or an answer (it stops on it)?

type Mode = "role" | "ending";
type Level = "a" | "b";
type LQ = { key: string; xs: number[]; deg: number; options: string[]; right: number };
const W = 460, S = 6, PAD = 16, dHi = 41, dLo = 26, H = (dHi - dLo) * S + 2 * PAD + 14;
const yOf = (d: number) => PAD + 14 + (dHi - d) * S;
const ROLES: Record<Level, NoteRole[]> = { a: ["chord", "passing", "neighbour"], b: ["chord", "passing", "neighbour", "suspension", "free"] };

/** A line of 8 notes that moves mostly by step and ends on `end`. */
function phrase(end: number) {
  const back = [end];
  while (back.length < 8) {
    const x = back[back.length - 1], d = [-2, -1, -1, 1, 1, 2][rnd(6)];
    if (x + d >= 0 && x + d <= 8) back.push(x + d);
  }
  return back.reverse();
}

export function MusicMelodyQuizFigure({ t }: { t?: TrackTranslations }) {
  const [mode, setMode] = useState<Mode>("role");
  const [level, setLevel] = useState<Level>("a");
  const [given, setGiven] = useState<{ q: string; i: number } | null>(null);
  const vis = useVisible<HTMLDivElement>();
  const pl = usePlayer(vis.on);

  const chordAt = (deg: number) => { const c = keyChord(C_TONIC, "major", deg); return [bassOf(c), ...voiceRun([c], true)[0]]; };
  const play = (q: LQ) => {
    const tune = q.xs.map(x => majorStep(72, x));
    if (mode === "role") { pl.play([[...chordAt(q.deg), tune[0]], [tune[1]], [tune[2]]], { gap: 0.6, hold: 1.2, velocity: 0.65 }); return; }
    // the ending: I under the start; level a also puts the last chord under the last note
    pl.play(tune.map((m, i) => (i === 0 ? [...chordAt(1), m] : i === 7 && level === "a" ? [...chordAt(q.deg), m] : [m])), { gap: 0.42, hold: 0.8, velocity: 0.68 });
  };

  const make = (avoid: string | null): LQ => {
    for (;;) {
      if (mode === "ending") {
        const answer = rnd(2) === 0, end = answer ? [0, 7][rnd(2)] : [1, 4, 6][rnd(3)], xs = phrase(end), key = `e:${xs.join()}`;
        if (key === avoid) continue;
        return { key, xs, deg: answer ? 1 : 5, right: answer ? 1 : 0, options: [tx(t, "figMus_mlqQuestion", "a question"), tx(t, "figMus_mlqAnswer", "an answer")] };
      }
      const pool = ROLES[level], want = pool[rnd(pool.length)], deg = [1, 4, 5, 6][rnd(4)];
      const a = rnd(8), x = a + rnd(5) - 2, b = x + rnd(5) - 2, key = `r:${deg}:${a}:${x}:${b}`;
      if (key === avoid || x < 0 || b < 0 || x > 8 || b > 8 || noteRole(a, x, b, deg) !== want) continue;
      return { key, xs: [a, x, b], deg, options: pool.map(r => roleName(t, r)), right: pool.indexOf(want) };
    }
  };

  const stage = (q: LQ, { submit, feedback }: StageApi) => {
    const tone = feedback ? (feedback.ok ? C.green : C.red) : C.amber, c = keyChord(C_TONIC, "major", q.deg);
    const mark = mode === "role" ? 1 : 7, n = q.xs.length, x = (i: number) => (mode === "role" ? 170 + i * 85 : 90 + i * 46);
    return (
      <div className="px-3 pb-4">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none mx-auto" style={{ maxHeight: 190 }}>
          <TrebleStaff x0={16} x1={W - 12} yOf={yOf} s={S} />
          {mode === "role" && <T x={x(0)} y={15} anchor="middle" size={14} bold color={C.sky}>{chordSymbol(c.root, c.q)}</T>}
          {(mode === "role" || feedback) && Array.from({ length: n }, (_, i) => (
            <WrittenNote key={i} n={{ d: 28 + q.xs[i], a: 0 }} x={x(i)} yOf={yOf} s={S} filled color={i === mark ? tone : pl.step === i ? C.sky : C.fg} />
          ))}
        </svg>
        <ChoiceButtons options={q.options} right={q.right} picked={given?.q === q.key ? given.i : null} feedback={feedback}
          onPick={i => { if (feedback) return; setGiven({ q: q.key, i }); submit(i === q.right); }}
          extra={<button type="button" onClick={() => play(q)} className="h-11 px-3 rounded-xl border-2 border-[var(--border)] flex items-center text-[var(--text-muted)] hover:text-[var(--text-main)]" aria-label={tx(t, "figMus_dqAgain", "hear it again")}><Volume2 size={18} /></button>} />
      </div>
    );
  };

  return (
    <Figure title={tx(t, "figMus_mlqTitle", "Practice: melody")} head={<InstrumentChoice t={t} />} controls={<VolumeSlider t={t} />}
      note={tx(t, "figMus_mlqNote", "Roles: first spell the chord (Am is A C E) and check whether the marked note is in it. If it is not, look at how it comes and goes: through by step in one direction is a passing note, out and back by step is a neighbour note, held over and then a step down is a suspension. Endings: sing the last note, then sing the home note you still have in your ear. If they are the same, it was an answer.")}>
      <div ref={vis.ref}>
        <Practice<LQ> t={t} id={`music-melody-${mode}-${level}`} make={make} art={<ChordArt />} stage={stage}
          settings={<>
            <Choice value={mode} onChange={setMode} options={[["role", tx(t, "figMus_mlqRole", "the note's role")], ["ending", tx(t, "figMus_mlqEnding", "question or answer")]]} />
            <Choice value={level} onChange={setLevel} options={mode === "role"
              ? [["a", tx(t, "figMus_mlqRa", "three roles")], ["b", tx(t, "figMus_mlqRb", "five roles")]]
              : [["a", tx(t, "figMus_mlqEa", "with the last chord")], ["b", tx(t, "figMus_mlqEb", "melody alone")]]} />
          </>}
          prompt={() => (mode === "role" ? tx(t, "figMus_mlqWhich", "what is the marked note?") : tx(t, "figMus_mlqHow", "a question or an answer?"))}
          solution={q => q.options[q.right]}
          onShow={q => { setGiven(null); if (mode === "ending") play(q); }}
          onAnswer={(q, ok) => { if (mode === "role" || !ok) play(q); }} />
      </div>
    </Figure>
  );
}
