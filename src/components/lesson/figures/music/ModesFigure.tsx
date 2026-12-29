"use client";

import { useState } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { Btn, C, Choice, Figure, Readout, Row, T, useVisible } from "@/components/lesson/kit/figure";
import { VolumeSlider } from "@/components/lesson/kit/audio/VolumeSlider";
import { SoundButton } from "@/components/lesson/kit/audio/SoundButton";
import { InstrumentChoice, loadStatus } from "@/components/lesson/kit/audio/useInstrument";
import { TrebleStaff, WrittenNote } from "./chordStaff";
import { BRIGHTNESS, fifth, keyNo, modeOf, modeScale, modeSignature, modeSizes, nameOf, type ModeId } from "./harmony";
import { modeName } from "./modeNames";
import { usePlayer } from "./usePlayer";

// ── What this figure shows ────────────────────────────────────────────────────
// The seven modes, seen two ways. Same notes: the seven notes of one major key
// stay and the home note moves. Same tonic: the home stays and the notes
// change, one at a time from the brightest mode to the darkest. Under the
// staff, the line of fifths: a mode is a frame of seven neighbours, and the
// two views are the home moving inside a still frame, or the frame sliding
// over a still home.

type View = "tonic" | "notes";
const W = 600, S = 5.5, X0 = 16, PAD = 26, dHi = 42, dLo = 27, STAFF_H = (dHi - dLo) * S + 2 * PAD;
const Y_LINE = STAFF_H + 62, CELL = 43, H = Y_LINE + 58;
const yOf = (d: number) => PAD + (dHi - d) * S;
const KEYS = [-2, -1, 0, 1, 2, 3, 4];                       // B♭ F C G D A E
const MAJOR = modeSizes("ionian");

export function MusicModesFigure({ t }: { t?: TrackTranslations }) {
  const [id, setId] = useState<ModeId>("dorian");
  const [view, setView] = useState<View>("tonic");
  const [p, setP] = useState(0);
  const vis = useVisible<HTMLDivElement>();
  const pl = usePlayer(vis.on);

  const homeOf = (i: ModeId, v: View, k: number) => (v === "tonic" ? k : k + modeOf(i).f);
  const r = homeOf(id, view, p), parent = modeSignature(id, r);
  const scaleFor = (i: ModeId, v: View, k: number) => {
    const home = fifth(homeOf(i, v, k));
    return modeScale(i, home.d > 32 ? { ...home, d: home.d - 7 } : home);     // A and B start below the staff
  };
  const scale = scaleFor(id, view, p), sizes = modeSizes(id);
  const play = (i = id, v = view, k = p) => {
    const keys = scaleFor(i, v, k).map(keyNo);
    // the home note in the bass, so the ear knows where home is
    pl.play(keys.map((m, n) => (n % 2 === 0 ? [m, keys[0] - 12] : [m])), { gap: 0.4, hold: 0.7 });
  };
  const step = pl.step;

  const xOf = (k: number) => 92 + k * 67;
  const diff = (k: number) => (k === 7 ? 0 : sizes[k] - MAJOR[k]);
  const cx = (q: number) => 300 + (q - p) * CELL;
  const changed = sizes.map((_, k) => k).filter(k => diff(k) !== 0).map(k => `${diff(k) < 0 ? "♭" : "♯"}${k + 1}`).join(" ");
  const steps = [...sizes.slice(1), 12].map((s, k) => s - sizes[k]);

  return (
    <Figure title={tx(t, "figMus_modTitle", "Seven modes, two ways to see them")}
      head={<InstrumentChoice t={t} />}
      controls={<>
        <Row>
          <Choice value={view} onChange={v => { setView(v); play(id, v); }} options={[
            ["tonic", tx(t, "figMus_modSameTonic", "same home, notes change")], ["notes", tx(t, "figMus_modSameNotes", "same notes, home moves")],
          ]} />
        </Row>
        <Row>
          <span className="text-[10px] font-mono text-[var(--text-muted)]">{tx(t, "figMus_modBright", "bright → dark")}</span>
          <Choice value={id} onChange={v => { setId(v); play(v); }} options={BRIGHTNESS.map(b => [b, modeName(t, b)] as const)} />
        </Row>
        <Row>
          <span className="text-[10px] font-mono text-[var(--text-muted)]">{view === "tonic" ? tx(t, "figMus_modHome", "home note") : tx(t, "figMus_modKey", "major key")}</span>
          {KEYS.map(k => <Btn key={k} active={k === p} onClick={() => { setP(k); play(id, view, k); }}>{nameOf(fifth(k))}</Btn>)}
        </Row>
        <Row>
          <Readout color={C.sky}>{nameOf(fifth(r))} {modeName(t, id)}</Readout>
          <Readout>{tx(t, "figMus_modSteps", "steps")}: {steps.join(" ")}</Readout>
          <Readout color={C.green}>{tx(t, "figMus_modSameAs", "same notes as")} {nameOf(fifth(parent))} {tx(t, "figMus_sbMajor", "major")}</Readout>
          <Readout color={C.purple}>{tx(t, "figMus_modVsMajor", "against the major")}: {changed || tx(t, "figMus_modNone", "no change")}</Readout>
        </Row>
        <VolumeSlider t={t} />
      </>}
      note={tx(t, "figMus_modNote", "With the home fixed, walk from Lydian to Locrian: each mode lowers exactly one more degree (purple), and the frame on the line of fifths slides one place to the left. Then switch to \"same notes\": now the frame stays still and only the home (blue) moves inside it. It is the same family seen from two sides. The low note under the scale repeats the home; without it, the ear easily goes back to hearing the major key.")}>
      <div ref={vis.ref}>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block select-none">
          <TrebleStaff x0={X0} x1={W - 10} yOf={yOf} s={S} />
          {scale.map((n, k) => {
            const on = step === k, color = on ? C.green : k % 7 === 0 ? C.sky : diff(k) < 0 ? C.purple : diff(k) > 0 ? C.amber : C.fg;
            return (
              <g key={k}>
                <WrittenNote n={n} x={xOf(k)} yOf={yOf} s={S} color={color} filled={on || k % 7 === 0} />
                <T x={xOf(k)} y={STAFF_H + 4} anchor="middle" size={13} bold color={color}>{(diff(k) < 0 ? "♭" : diff(k) > 0 ? "♯" : "") + (k + 1)}</T>
                <T x={xOf(k)} y={STAFF_H + 20} anchor="middle" size={11} color={color}>{nameOf(n)}</T>
                {k < 7 && <T x={(xOf(k) + xOf(k + 1)) / 2} y={14} anchor="middle" size={10} bold color={steps[k] === 1 ? C.red : C.muted}>{steps[k] === 1 ? tx(t, "figMus_sbHalf", "half") : tx(t, "figMus_sbWhole", "whole")}</T>}
              </g>
            );
          })}
          <T x={X0} y={Y_LINE - 12} size={9}>{tx(t, "figMus_modLine", "line of fifths: the frame holds the mode's seven notes, the blue one is home")}</T>
          <rect x={cx(parent - 1) - CELL / 2 + 1} y={Y_LINE} width={7 * CELL - 2} height={36} rx={8} fill={C.green} fillOpacity={0.1} stroke={C.green} strokeWidth={1.8} />
          {Array.from({ length: 13 }, (_, i) => p - 6 + i).map(q => {
            const inside = q >= parent - 1 && q <= parent + 5;
            return (
              <g key={q}>
                {q === r && <circle cx={cx(q)} cy={Y_LINE + 18} r={15} fill={C.sky} />}
                <T x={cx(q)} y={Y_LINE + 23} anchor="middle" size={13} bold={inside} color={q === r ? "#fff" : inside ? C.fg : C.muted}>{nameOf(fifth(q))}</T>
              </g>
            );
          })}
        </svg>
        <div className="px-3 pb-3 flex flex-wrap items-center gap-2">
          <SoundButton on={pl.playing} onClick={() => (pl.playing ? pl.stop() : play())}>{pl.playing ? tx(t, "figMus_stop", "stop") : tx(t, "figMus_modPlay", "play the mode")}</SoundButton>
          {loadStatus(t, pl.inst, pl.load) && <span className="text-[11px] font-mono text-[var(--text-muted)]">{loadStatus(t, pl.inst, pl.load)}</span>}
        </div>
      </div>
    </Figure>
  );
}
