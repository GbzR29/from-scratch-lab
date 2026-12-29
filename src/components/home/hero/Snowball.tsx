"use client";

// ── Hero figure: a ball rolling through snow ────────────────────────────────
// The snow is a height map h. Every frame the ball lowers it to its own underside
// wherever that is lower, h ← min(h, y_ball), and the track stays. The slider sets
// the depth of fresh snow; the ball sinks SNOW_SINK of it.

import { useRef, useState } from "react";
import { HeroFrame, type HeroProps } from "./frame";
import { GLStage } from "./GLStage";

const load = () => import("./stages/SnowStage");
/** Fraction of the fresh snow the ball sinks into: SNOW_DEFAULT.sink, not imported because it comes with the shaders. */
const SNOW_SINK = 0.75;

export default function Snowball({ ui, num, onNext, figNo }: HeroProps) {
  const [cm, setCm] = useState(18);
  const figRef = useRef<HTMLElement>(null);
  return (
    <HeroFrame figRef={figRef} ui={ui} onNext={onNext} figNo={figNo}
      caption={ui.homeFigSnowCaption ?? "a ball rolls through the snow"}
      aria={ui.homeFigSnowAria ?? "A ball rolling over fresh snow and leaving a track; it follows the pointer"}
      slider={{ label: ui.homeFigSnowSlider ?? "fresh snow", value: `${num(cm, 0)} cm`, min: 4, max: 30, step: 1, at: cm, set: setCm }}
      formula={<><i>h</i> ← min(<i>h</i>, <i>y</i><sub>{ui.homeFigSnowBall ?? "ball"}</sub>) · {ui.homeFigSnowTrack ?? "track"} <b>{num(cm * SNOW_SINK, 0)} cm</b></>}
      stage={<GLStage load={load} value={cm / 100} inGallery={!onNext} />} />
  );
}
