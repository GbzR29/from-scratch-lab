"use client";

// ── WebGL stage of a hero figure ────────────────────────────────────────────
// The scenes come from the lessons (their shaders are long), so a figure loads
// its scene only when the card is about to be seen: the home page itself stays
// small. Until then, and if the download fails, the stage is a dark plate
// (.hm-fig-gl). The scenes are in ./stages, one per figure, drawn on HeroGL.

import { useEffect, useRef, useState, type ComponentType } from "react";

/** What every scene gets from its figure. */
export type StageProps = {
  /** The slider's value. */
  value: number;
  /** In the gallery, which phones scroll sideways, a finger on the drawing moves the page only. */
  inGallery: boolean;
};

export function GLStage<P extends StageProps>({ load, ...props }: P & {
  /** Imports the scene, e.g. () => import("./stages/OceanStage"). Must be the same function on every render. */
  load: () => Promise<{ default: ComponentType<P> }>;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [Scene, setScene] = useState<ComponentType<P> | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let alive = true;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      load().then(m => { if (alive) setScene(() => m.default); }, () => { /* offline: the plate stays */ });
    }, { rootMargin: "200px" });
    io.observe(el);
    return () => { alive = false; io.disconnect(); };
  }, [load]);
  return <div ref={ref} className="absolute inset-0">{Scene && <Scene {...(props as unknown as P)} />}</div>;
}
