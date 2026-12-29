"use client";

// The triangle of /explore/gpu, going through the pipeline again and again.

import { useEffect, useRef } from "react";
import { createStage } from "../gpu/stage";
import type { PreviewProps } from "../LivePicture";

export default function GpuPreview({ onReady }: PreviewProps) {
  const back = useRef<HTMLCanvasElement>(null), front = useRef<HTMLCanvasElement>(null), ready = useRef(onReady);
  useEffect(() => {
    const s = createStage(back.current!, front.current!, false);
    s.loop();
    ready.current();
    return () => s.destroy();
  }, []);
  return <><canvas ref={back} /><canvas ref={front} style={{ fontFamily: "var(--font-dm-mono), monospace" }} /></>;
}
