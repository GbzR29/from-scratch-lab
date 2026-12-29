"use client";

// ── The canvas of a WebGL hero figure ───────────────────────────────────────
// GLView in the shape of the home card, with what the home page needs: the
// wheel and vertical swipes still scroll the page, the scene runs only on
// screen, and slow computers get fewer pixels instead of a slow page.

import { useRef, useState } from "react";
import { GLView, type Look, type Size } from "@/components/lesson/kit/gl/GLView";
import { useResolution } from "@/components/lesson/kit/gl/useResolution";
import { useHeroClock } from "../frame";

export function HeroGL<R>({ init, draw, look, onLook, onHover, orbit, tick, still = false }: {
  init: (gl: WebGL2RenderingContext) => Promise<R>;
  draw: (gl: WebGL2RenderingContext, res: R, size: Size) => void;
  look: Look;
  onLook?: (l: Look) => void;
  onHover?: (ndc: { x: number; y: number } | null) => void;
  orbit?: boolean;
  /** Advances the scene by dt seconds; the redraw follows. */
  tick: (dt: number) => void;
  /** The picture does not move, it only gets sharper: runs under reduced motion too. */
  still?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [res, measure] = useResolution();
  const [ready, setReady] = useState(false);

  useHeroClock(ref, dt => {
    if (!ready) return;
    tick(dt);
    measure();
  }, still);

  return (
    <div ref={ref}>
      <GLView<R> init={async gl => { const r = await init(gl); setReady(true); return r; }} draw={draw}
        look={look} onLook={onLook} onHover={onHover} orbit={orbit} frame={[look, draw]} resolution={res}
        aspect={440 / 320} phoneAspect={null} wheelZoom={false} touchAction="pan-y" />
    </div>
  );
}
