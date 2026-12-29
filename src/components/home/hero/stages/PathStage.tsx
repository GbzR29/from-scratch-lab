"use client";

// ── Scene: a path-traced room ───────────────────────────────────────────────
// The path tracing lesson's renderer (pathScene.ts). Each frame adds SPP random
// paths per pixel to an average; turning the room or changing the bounces starts
// it again, and it rests once the noise is gone.

import { useRef, useState } from "react";
import type { Look, Size } from "@/components/lesson/kit/gl/GLView";
import { DEFAULT_PATH } from "@/components/lesson/figures/rt/pathShader";
import { drawPath, initPath, type PathRes } from "@/components/lesson/figures/rt/pathScene";
import type { StageProps } from "../GLStage";
import { HeroGL } from "./HeroGL";

const SPP = 2, REST = 800;      // paths per pixel per frame; frames before it rests
const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));

export default function PathStage({ value, inGallery, onSamples }: StageProps & { onSamples: (n: number) => void }) {
  const [look, setLook] = useState<Look>({ yaw: 0.08, pitch: -0.04, fov: 0.61 });
  const [, setFrame] = useState(0);
  const frames = useRef(0);
  const draw = (gl: WebGL2RenderingContext, r: PathRes, size: Size) => {
    drawPath(gl, r, size, look, { ...DEFAULT_PATH, spp: SPP, exposure: 1.7, bounces: value });
    frames.current = r.frames;
  };
  return (
    <HeroGL init={initPath} draw={draw} look={look} orbit still inGallery={inGallery}
      onLook={l => setLook({ ...l, yaw: clamp(l.yaw, 0.7), pitch: clamp(l.pitch, 0.5) })}
      tick={() => { if (frames.current < REST) { onSamples(frames.current * SPP); setFrame(f => f + 1); } }} />
  );
}
