"use client";

import { useState } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { GLView, useAnimationTime, type Look, type Size } from "../../kit/gl/GLView";
import { useVisible } from "../../kit/figure";
import { DEFAULT_PATH, type PathParams } from "./pathShader";
import { MAX_FRAMES, drawPath, initPath, type PathRes } from "./pathScene";
import { FigureShell } from "@/components/lesson/kit/FigureShell";

// ── What this figure shows ────────────────────────────────────────────────────
// Progressive path tracing of a Cornell box. Every frame adds `spp` random
// paths per pixel to a running average kept in a float texture; the image
// starts as noise and converges. Any change (camera, settings) restarts it.

const MATS = ["diffuse", "metal", "glass"] as const;

export function PathTracerFigure({ t }: { t?: TrackTranslations }) {
  const [look, setLook] = useState<Look>({ yaw: 0, pitch: 0, fov: 0.75 });
  const [p, setP] = useState<PathParams>({ ...DEFAULT_PATH });
  const [stats, setStats] = useState({ frames: 0, spp: 0, float: true });
  const { ref: figRef, on: inView } = useVisible<HTMLElement>();
  const running = inView && stats.frames < MAX_FRAMES;
  const tick = useAnimationTime(running);
  const set = <K extends keyof PathParams>(k: K, v: PathParams[K]) => setP(o => ({ ...o, [k]: v }));

  const draw = (gl: WebGL2RenderingContext, r: PathRes, size: Size) => {
    drawPath(gl, r, size, look, p);
    if (r.frames !== stats.frames && (r.frames % 4 === 0 || r.frames < 8 || r.frames === MAX_FRAMES)) setStats({ frames: r.frames, spp: r.frames * p.spp, float: r.float });
    else if (r.frames === 0 && stats.frames !== 0) setStats({ frames: 0, spp: 0, float: r.float });
  };

  const btn = (active: boolean) =>
    `px-2.5 py-1 text-[10px] font-semibold rounded-lg border transition-all ${active
      ? "border-[var(--primary)]/50 text-[var(--primary)] bg-[var(--primary-low)]"
      : "border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--primary)] hover:border-[var(--primary)]/40"}`;
  const slider = (label: string, value: number, onChange: (v: number) => void, min: number, max: number, step: number) => (
    <label key={label} className="flex items-center gap-2">
      <span className="text-[10px] font-mono text-[var(--text-muted)] w-24 shrink-0">{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} className="flex-1 min-w-0 accent-[var(--primary)]" />
      <span className="text-[10px] font-mono text-[var(--primary)] w-10 text-right">{value}</span>
    </label>
  );

  return (
    <FigureShell ref={figRef}>
      <div className="px-4 py-2.5 border-b border-[var(--border)] bg-[var(--surface)] flex items-center justify-between gap-3 flex-wrap">
        <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)]">{tx(t, "figPath_title", "A Progressive Path Tracer — Cornell Box")}</span>
        <span className="text-[9px] text-[var(--text-muted)] font-mono">{tx(t, "figPath_hint", "drag to orbit · any change restarts the average")}</span>
      </div>
      <div className="bg-[var(--code-bg)] border-b border-[var(--border)] p-2 relative">
        <GLView<PathRes> orbit init={initPath} draw={draw} look={look}
          onLook={l => setLook({ ...l, yaw: Math.max(-0.7, Math.min(0.7, l.yaw)), pitch: Math.max(-0.5, Math.min(0.5, l.pitch)) })} fovRange={[0.5, 1.1]}
          frame={[look, p, tick]} aspect={4 / 3} className="max-w-[640px] mx-auto" />
        <div className="absolute top-3 left-3 font-mono text-[10px] text-white/85 bg-black/45 rounded px-2 py-1 pointer-events-none">
          {stats.spp} {tx(t, "figPath_spp", "samples / pixel")}{stats.frames >= MAX_FRAMES ? " · done" : ""}{stats.float ? "" : " · 8-bit fallback"}
        </div>
      </div>
      <div className="p-4 md:p-5 space-y-3">
        <div className="flex gap-1.5 flex-wrap items-center">
          <span className="text-[9px] font-bold uppercase tracking-widest text-[var(--text-muted)] mr-1">{tx(t, "figPath_sampling", "sampling")}</span>
          <button className={btn(p.sampling === 0)} onClick={() => set("sampling", 0)}>uniform</button>
          <button className={btn(p.sampling === 1)} onClick={() => set("sampling", 1)}>cosine-weighted</button>
          <button className={btn(p.nee)} onClick={() => set("nee", !p.nee)}>{p.nee ? "✓ " : ""}next event estimation</button>
          <button className={btn(p.roulette)} onClick={() => set("roulette", !p.roulette)}>{p.roulette ? "✓ " : ""}Russian roulette</button>
        </div>
        <div className="flex gap-1.5 flex-wrap items-center">
          <span className="text-[9px] font-bold uppercase tracking-widest text-[var(--text-muted)] mr-1">{tx(t, "figPath_left", "left sphere")}</span>
          {MATS.map((m, i) => <button key={m} className={btn(p.matA === i)} onClick={() => set("matA", i)}>{m}</button>)}
          <span className="text-[9px] font-bold uppercase tracking-widest text-[var(--text-muted)] mx-1">{tx(t, "figPath_right", "right sphere")}</span>
          {MATS.map((m, i) => <button key={m} className={btn(p.matB === i)} onClick={() => set("matB", i)}>{m}</button>)}
        </div>
        <div className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
          {slider("max bounces", p.bounces, v => set("bounces", v), 0, 12, 1)}
          {slider("samples / frame", p.spp, v => set("spp", v), 1, 16, 1)}
          {slider("light size", p.lightSize, v => set("lightSize", v), 0.03, 0.9, 0.01)}
          {slider("metal roughness", p.rough, v => set("rough", v), 0, 1, 0.01)}
          {slider("exposure", p.exposure, v => set("exposure", v), 0.2, 4, 0.05)}
        </div>
        <p className="text-[12px] text-[var(--text-muted)] leading-relaxed">
          {tx(t, "figPath_note", "Watch the noise melt as samples accumulate. Things to try: switch to uniform sampling and see how much slower the noise clears. Turn off next event estimation and shrink the light: paths must now hit a tiny light by chance, and the image stays speckled far longer. Set the bounces to 0 for direct light only (no colour bleeding from the red and green walls), then 1, 2… each bounce adds one more generation of indirect light.")}
        </p>
      </div>
    </FigureShell>
  );
}
