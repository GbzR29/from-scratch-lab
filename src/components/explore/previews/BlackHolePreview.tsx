"use client";

// The fall of /explore/black-hole up to the horizon, sped up, with the same ray tracer.

import { useEffect, useRef, useState } from "react";
import { useResolution } from "@/components/lesson/kit/gl/useResolution";
import { CROSSING, radiusAt } from "@/lib/explore/fall";
import { DOWN, View } from "../blackhole/View";
import type { PreviewProps } from "../LivePicture";

const FASTER = 2.5, SWAY = 0.16;                // ×, and how far the eyes wander, rad

export default function BlackHolePreview({ onReady }: PreviewProps) {
  const [t, setT] = useState(0), [ready, setReady] = useState(false), [resolution, measure] = useResolution();
  const tell = useRef(onReady);
  useEffect(() => {
    if (!ready) return;
    tell.current();
    let raf = 0, last = performance.now(), sum = 0;
    const loop = (now: number) => {
      sum += Math.max(0, Math.min(0.1, (now - last) / 1000));
      last = now;
      measure();
      // There and back, slowest at both ends: it never jumps
      setT((CROSSING / 2) * (1 - Math.cos((2 * Math.PI * sum * FASTER) / (2 * CROSSING))));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [ready, measure]);
  const look = { ...DOWN, yaw: DOWN.yaw + SWAY * Math.sin(t / 5) };
  return <View r={radiusAt(t)} clock={t} look={look} resolution={0.6 * resolution} centred onReady={() => setReady(true)} />;
}
