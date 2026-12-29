"use client";

// ── Scene: a black hole before a sky of galaxies ────────────────────────────
// The black hole lesson's renderer (blackholeScene.ts) with its deep sky. The
// camera circles slowly, so one galaxy after another passes behind the hole.

import { useState } from "react";
import type { Look, Size } from "@/components/lesson/kit/gl/GLView";
import { BLACKHOLE_DEFAULT, drawBlackHole, initBlackHole, type BlackHoleRes } from "@/components/lesson/figures/blackhole/blackholeScene";
import type { StageProps } from "../GLStage";
import { HeroGL } from "./HeroGL";

const START: Look = { yaw: 0, pitch: -0.16, fov: 0.85 };
const PARAMS = { ...BLACKHOLE_DEFAULT, back: 2, rOut: 9, step: 0.08 };
const DRIFT = 0.02;             // rad/s

export default function BlackHoleStage({ value, inGallery }: StageProps) {
  const [look, setLook] = useState(START);
  const [clock, setClock] = useState(0);
  const draw = (gl: WebGL2RenderingContext, r: BlackHoleRes, size: Size) => drawBlackHole(gl, r, size, look, { ...PARAMS, dist: value }, clock);
  return (
    <HeroGL init={gl => initBlackHole(gl, true)} draw={draw} look={look} onLook={setLook} orbit inGallery={inGallery}
      tick={dt => { setClock(c => c + dt); setLook(l => ({ ...l, yaw: l.yaw + dt * DRIFT })); }} />
  );
}
