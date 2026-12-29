"use client";

// The two pendulums of /explore/chaos, from just before they part; `crowd` = many, dropped now.

import { useEffect, useRef } from "react";
import { createStage } from "../chaos/stage";
import type { PreviewProps } from "../LivePicture";

/** Starts up to 0.02 rad apart, not the experience's 10⁻⁶: a passing mouse does not wait ten seconds for them to part. */
const CROWD = 240, SPREAD = 0.02;
/** s into the run when the preview starts: the fan is about to open, the pair about to part. */
const CROWD_FROM = 2.8, PAIR_FROM = 7.5;
const none = () => {};

export default function ChaosPreview({ onReady, crowd = false }: PreviewProps & { crowd?: boolean }) {
  const back = useRef<HTMLCanvasElement>(null), front = useRef<HTMLCanvasElement>(null), ready = useRef(onReady);
  useEffect(() => {
    const s = createStage(back.current!, front.current!, { tick: none, parted: none, tips: none }, { calm: true, centred: !crowd });
    if (crowd) s.run(CROWD, SPREAD, CROWD_FROM); else s.run(2, 1e-6, PAIR_FROM);
    ready.current();
    return () => s.destroy();
  }, [crowd]);
  return <><canvas ref={back} /><canvas ref={front} /></>;
}
