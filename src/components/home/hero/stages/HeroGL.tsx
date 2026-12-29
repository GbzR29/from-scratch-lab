"use client";

// ── The canvas of a WebGL hero figure ───────────────────────────────────────
// GLView in the shape of the home card, with what the home page needs: the
// wheel and vertical swipes still scroll the page, the scene runs only on
// screen, and slow computers get fewer pixels instead of a slow page.

import { useRef, useState } from "react";
import { GLView, type Look, type Size } from "@/components/lesson/kit/gl/GLView";
import { useHeroClock } from "../frame";

// Frames averaged before deciding, and the frame time (s) that counts as slow
const SAMPLE = 24, SLOW = 0.026, MIN_RES = 0.3;

export function HeroGL<R>({ init, draw, look, onLook, onHover, orbit, tick, still = false, inGallery }: {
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
  inGallery: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [res, setRes] = useState(() => Math.min(1, 1.25 / (window.devicePixelRatio || 1)));   // sharp enough on phones, too
  const [ready, setReady] = useState(false);
  const pace = useRef({ last: 0, sum: 0, n: 0 });

  useHeroClock(ref, dt => {
    if (!ready) return;
    tick(dt);
    // The clock caps dt, so the real frame time is measured here
    const now = performance.now(), p = pace.current;
    const real = (now - p.last) / 1000;
    p.last = now;
    if (real > 0.5) return;                       // came back from off screen
    p.sum += real; p.n++;
    if (p.n < SAMPLE) return;
    if (p.sum / p.n > SLOW && res > MIN_RES) setRes(Math.max(MIN_RES, res * 0.75));
    p.sum = 0; p.n = 0;
  }, still);

  return (
    <div ref={ref}>
      <GLView<R> init={async gl => { const r = await init(gl); setReady(true); return r; }} draw={draw}
        look={look} onLook={onLook} onHover={onHover} orbit={orbit} frame={[look, draw]} resolution={res}
        aspect={440 / 320} phoneAspect={null} wheelZoom={false} touchAction={inGallery ? "auto" : "pan-y"} />
    </div>
  );
}
