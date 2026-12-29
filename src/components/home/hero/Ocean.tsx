"use client";

// ── Hero figure: the sea the wind makes ─────────────────────────────────────
// Thousands of waves summed by an FFT, their heights drawn from a spectrum that
// depends on the wind. H_s = 4√m₀, the average height of the highest third of the
// waves, comes from the same spectrum (m₀ is its area).

import { useMemo, useRef, useState } from "react";
import { seaStats } from "@/components/lesson/figures/ocean/spectrum";
import { HeroFrame, type HeroProps } from "./frame";
import { GLStage } from "./GLStage";
import { seaAt } from "./seaAt";

const load = () => import("./stages/OceanStage");

export default function Ocean({ ui, num, onNext, figNo }: HeroProps) {
  const [wind, setWind] = useState(11);
  const figRef = useRef<HTMLElement>(null);
  const hs = useMemo(() => seaStats(seaAt(wind)).hs, [wind]);
  return (
    <HeroFrame figRef={figRef} ui={ui} onNext={onNext} figNo={figNo}
      caption={ui.homeFigSeaCaption ?? "the wind makes the sea"}
      aria={ui.homeFigSeaAria ?? "An ocean made of thousands of waves added together; the wind speed sets how high they are"}
      slider={{ label: ui.homeFigSeaSlider ?? "wind speed U", value: `${num(wind, 0)} m/s`, min: 3, max: 20, step: 1, at: wind, set: setWind }}
      formula={<><i>H</i>ₛ = 4√<i>m</i>₀ = <b>{num(hs, 1)} m</b></>}
      stage={<GLStage load={load} value={wind} inGallery={!onNext} />} />
  );
}
