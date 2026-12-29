"use client";

// ── Hero figure: a black hole and its sky ───────────────────────────────────
// Light aimed closer than b = (3√3/2)·r_s to the hole falls in, which makes the
// dark disk (the shadow); light that passes farther out is bent, which turns the
// galaxies behind into arcs. The slider sets how far away we are, in r_s.

import { useRef, useState } from "react";
import { shadowRadius } from "@/components/lesson/figures/blackhole/geodesic";
import { HeroFrame, type HeroProps } from "./frame";
import { GLStage } from "./GLStage";

const load = () => import("./stages/BlackHoleStage");

export default function BlackHole({ ui, num, onNext, figNo }: HeroProps) {
  const [dist, setDist] = useState(22);
  const figRef = useRef<HTMLElement>(null);
  const shadow = (2 * shadowRadius(dist) * 180) / Math.PI;
  return (
    <HeroFrame figRef={figRef} ui={ui} onNext={onNext} figNo={figNo}
      caption={ui.homeFigHoleCaption ?? "a black hole bends the sky"}
      aria={ui.homeFigHoleAria ?? "A black hole with a glowing disk in front of stars and galaxies; its gravity bends their light into arcs and rings"}
      slider={{ label: ui.homeFigHoleSlider ?? "distance D", value: <>{num(dist, 0)} r<sub>s</sub></>, min: 12, max: 45, step: 1, at: dist, set: setDist }}
      formula={<><i>b</i> = 3√3 <i>r</i>ₛ / 2 · {ui.homeFigHoleShadow ?? "shadow"} <b>{num(shadow, 1)}°</b></>}
      stage={<GLStage load={load} value={dist} inGallery={!onNext} />} />
  );
}
