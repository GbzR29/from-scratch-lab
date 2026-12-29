"use client";

// ── Scene: a sea made by the wind ───────────────────────────────────────────
// The ocean lesson's renderer (oceanScene.ts): three FFTs every frame.

import { useState } from "react";
import type { Look, Size } from "@/components/lesson/kit/gl/GLView";
import { DEFAULT_SKY_PARAMS, type SkyParams } from "@/components/lesson/figures/sky/proceduralSky";
import { DEFAULT_WATER } from "@/components/lesson/figures/water/waterParams";
import { drawOcean, initOcean, type OceanParams, type OceanRes } from "@/components/lesson/figures/ocean/oceanScene";
import { seaAt } from "../seaAt";
import type { StageProps } from "../GLStage";
import { HeroGL } from "./HeroGL";

const CAM = 5;
const SKY: SkyParams = { ...DEFAULT_SKY_PARAMS, sunEl: 9, sunAz: 72, cover: 0.4, model: 1 };
const ALL: [boolean, boolean, boolean] = [true, true, true];
const BASE: Omit<OceanParams, "sea"> = {
  chop: 1.2,
  foam: { bias: 0.5, gain: 3, life: 4, amount: 1, scale: 1.2 },
  water: { ...DEFAULT_WATER, depth: 400, slope: 0, detail: 0, shoreFoam: 0, caustics: 0, camHeight: CAM },
};

export default function OceanStage({ value, inGallery }: StageProps) {
  const [look, setLook] = useState<Look>({ yaw: 0.9, pitch: -0.1, fov: 1.0 });
  const [time, setTime] = useState(0);
  const draw = (gl: WebGL2RenderingContext, r: OceanRes, size: Size) => drawOcean(gl, r, size, look, { ...BASE, sea: seaAt(value) }, SKY, ALL, time);
  return (
    <HeroGL init={gl => initOcean(gl, CAM, 0)} draw={draw} look={look} inGallery={inGallery}
      onLook={l => setLook({ ...l, pitch: Math.max(-0.6, Math.min(0.3, l.pitch)) })} tick={dt => setTime(s => s + dt)} />
  );
}
