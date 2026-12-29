"use client";

// ── Hero figure: a path-traced room ─────────────────────────────────────────
// Each pixel is the average of N random light paths, so its noise falls like
// 1/√N: four times the paths, half the noise. The slider sets how many times the
// light may bounce; with one bounce, whatever the lamp does not reach is black.

import { useRef, useState } from "react";
import { HeroFrame, type HeroProps } from "./frame";
import { GLStage } from "./GLStage";

const load = () => import("./stages/PathStage");

export default function PathTracer({ ui, num, onNext, figNo }: HeroProps) {
  const [bounces, setBounces] = useState(5);
  const [samples, setSamples] = useState(0);
  const figRef = useRef<HTMLElement>(null);
  return (
    <HeroFrame figRef={figRef} ui={ui} onNext={onNext} figNo={figNo}
      caption={ui.homeFigPathCaption ?? "light bouncing around a room"}
      aria={ui.homeFigPathAria ?? "A room with a metal ball and a glass ball, drawn by following random light paths; the noise fades as paths add up"}
      slider={{ label: ui.homeFigPathSlider ?? "bounces of light", value: String(bounces), min: 1, max: 8, step: 1, at: bounces, set: setBounces }}
      formula={<>{ui.homeFigPathNoise ?? "noise"} ∝ 1/√<i>N</i> · <i>N</i> = <b>{num(samples, 0)}</b></>}
      stage={<GLStage load={load} value={bounces} inGallery={!onNext} onSamples={setSamples} />} />
  );
}
