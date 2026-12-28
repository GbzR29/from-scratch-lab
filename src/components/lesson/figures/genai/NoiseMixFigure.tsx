"use client";

import { useMemo, useState } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { C, Choice, Figure, Readout, Row, Slider, T, f2, fnPath, plot } from "@/components/lesson/kit/figure";
import { noise } from "./model";
import { Pixels, forScreen } from "./parts";

// ── What this figure shows ────────────────────────────────────────────────────
// Forward diffusion in one formula: x_t = a·image + s·noise. A drawing, a fixed
// noise and their mixture at time t, over the curves of a and s.

const N = 48;
const NOISE = noise(5, N * N);

/** The ringed planet of diffusion.py, on a finer grid. */
const IMAGE = Float32Array.from({ length: N * N }, (_, i) => {
  const k = 16 / N, x = ((i % N) - (N - 1) / 2) * k, y = (Math.floor(i / N) - (N - 1) / 2) * k;
  const ink = (d: number) => Math.max(0, Math.min(1, 0.5 - d / k));
  const u = x * Math.cos(0.4) - y * Math.sin(0.4), v = x * Math.sin(0.4) + y * Math.cos(0.4);
  return Math.max(ink(Math.abs(Math.hypot(u, v * 2.25) - 6.6) - 0.6), ink(Math.hypot(x, y) - 2.55));
});

const P = plot({ W: 560, H: 120, x0: 0, x1: 1, y0: 0, y1: 1.12 });
const image = (t: number) => Math.cos((t * Math.PI) / 2), dust = (t: number) => Math.sin((t * Math.PI) / 2);

export function NoiseMixFigure({ t }: { t?: TrackTranslations }) {
  const [time, setTime] = useState(0.35);
  const [mode, setMode] = useState<"mix" | "pile">("mix");
  const L = (k: string, en: string) => tx(t, `figGenMix_${k}`, en);
  const a = mode === "mix" ? image(time) : 1, s = mode === "mix" ? dust(time) : 4 * time;
  const mixed = useMemo(() => {
    const x = IMAGE.map((v, i) => a * v + s * NOISE[i]);
    // the piled-up version keeps the mixture's fixed screen range, so it burns out as it would in the network
    return mode === "mix" ? forScreen(x, a, s) : x.map((v) => (v + 1.5) / 3);
  }, [a, s, mode]);
  const variance = a * a * 0.12 + s * s;

  return (
    <Figure
      title={L("title", "Forward diffusion: from an image to noise")}
      head={<Choice value={mode} onChange={setMode} options={[["mix", L("mix", "mix")], ["pile", L("pile", "break it: only add")]] as const} />}
      controls={<>
        <Slider label={L("time", "time t")} value={time} min={0} max={1} step={0.01} onChange={setTime} />
        <Row>
          <Readout color={C.teal}>a = {f2(a, 3)}</Readout>
          <Readout color={C.amber}>s = {f2(s, 3)}</Readout>
          <Readout>a² + s² = {f2(a * a + s * s, 3)}</Readout>
          <Readout>{L("var", "variance")} {f2(variance)}</Readout>
        </Row>
      </>}
      note={L("note", "Slide t from 0 to 1. The image fades by a while the noise grows by s, and a² + s² stays 1 all the way, so the numbers the network receives keep about the same size. The planet is still visible at t = 0.5, although each pixel already carries as much noise as drawing: your eye averages neighbouring pixels, and so will the network. \"Only add\" keeps the image at full strength and piles noise on top: to hide it you need far larger numbers, and the network would have to cope with inputs of every size.")}
    >
      <div className="p-4">
        <div className="mx-auto grid max-w-[560px] grid-cols-3 gap-3">
          {([[IMAGE, L("image", "image"), C.teal], [NOISE.map((v) => (v + 1.5) / 3), L("noise", "noise"), C.amber], [mixed, `${L("at", "x at")} t = ${f2(time)}`, C.fg]] as const).map(([data, label, color], i) => (
            <div key={i}>
              <Pixels data={data} n={N} label={label} />
              <p className="mt-1 text-center font-mono text-[11px]" style={{ color }}>{label}</p>
            </div>
          ))}
        </div>
        {mode === "mix" && (
          <svg viewBox={`0 -4 ${P.W} ${P.H + 20}`} className="mx-auto mt-3 block h-auto w-full max-w-[560px]" role="img" aria-label={L("curves", "a falls from 1 to 0 while s rises from 0 to 1")}>
            <line x1={0} x2={P.W} y1={P.Y(0)} y2={P.Y(0)} stroke={C.axis} />
            <path d={fnPath(P, image)} fill="none" stroke={C.teal} strokeWidth={2} />
            <path d={fnPath(P, dust)} fill="none" stroke={C.amber} strokeWidth={2} />
            <line x1={P.X(time)} x2={P.X(time)} y1={0} y2={P.Y(0)} stroke={C.muted} strokeDasharray="3 3" />
            <circle cx={P.X(time)} cy={P.Y(a)} r={4.5} fill={C.teal} />
            <circle cx={P.X(time)} cy={P.Y(s)} r={4.5} fill={C.amber} />
            <T x={6} y={P.Y(1) - 4} color={C.teal} size={11}>a</T>
            <T x={14} y={P.Y(0.1)} color={C.amber} size={11}>s</T>
            <T x={0} y={P.H + 13} size={10}>t = 0</T>
            <T x={P.W} y={P.H + 13} size={10} anchor="end">t = 1</T>
          </svg>
        )}
      </div>
    </Figure>
  );
}
