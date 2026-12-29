"use client";

// ── Scene: a ball rolling through snow ──────────────────────────────────────
// The snow lesson's renderer (deformScene.ts). The ball goes after the pointer,
// and round a figure of eight when there is none.

import { useRef, useState } from "react";
import type { Size } from "@/components/lesson/kit/gl/GLView";
import { SNOW_DEFAULT, SNOW_LOOK, drawSnow, initSnow, stampSnow, type SnowParams, type SnowRes } from "@/components/lesson/figures/snow/deformScene";
import type { StageProps } from "../GLStage";
import { HeroGL } from "./HeroGL";

const PARAMS: SnowParams = { ...SNOW_DEFAULT, mode: "ball", inset: false };

export default function SnowStage({ value, inGallery }: StageProps) {
  const [time, setTime] = useState(0);
  const hover = useRef<{ x: number; y: number } | null>(null);
  const params = { ...PARAMS, depth: value };
  // The ball has already rolled for four seconds when the figure appears
  const init = async (gl: WebGL2RenderingContext) => {
    const r = await initSnow(gl);
    for (let i = 0; i < 120; i++) stampSnow(gl, r, 1 / 30, 440 / 320, params, null);
    return r;
  };
  const draw = (gl: WebGL2RenderingContext, r: SnowRes, size: Size) => drawSnow(gl, r, size, params, time, hover.current);
  return (
    <HeroGL init={init} draw={draw} look={SNOW_LOOK} inGallery={inGallery}
      onHover={p => { hover.current = p; }} tick={dt => setTime(s => s + dt)} />
  );
}
