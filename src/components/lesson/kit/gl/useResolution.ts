"use client";

// ── Fewer pixels for slow computers ──────────────────────────────────────────
// A heavy scene that covers much of the page measures its real frame time and draws
// smaller when it is slow, instead of making the whole page slow. Give the result to
// GLView's `resolution`.

import { useCallback, useRef, useState } from "react";

// Frames averaged before deciding, and the frame time (s) that counts as slow
const SAMPLE = 24, SLOW = 0.026, MIN_RES = 0.3;

/** The scale, and what to call on every frame that was drawn. */
export function useResolution(): [number, () => void] {
  const [res, setRes] = useState(() => (typeof window === "undefined" ? 1 : Math.min(1, 1.25 / (window.devicePixelRatio || 1))));   // sharp enough on phones, too
  const pace = useRef({ last: 0, sum: 0, n: 0 });
  const measure = useCallback(() => {
    const now = performance.now(), p = pace.current;
    const real = (now - p.last) / 1000;
    p.last = now;
    if (real > 0.5) return;                       // came back from off screen
    p.sum += real; p.n++;
    if (p.n < SAMPLE) return;
    if (p.sum / p.n > SLOW) setRes((r) => Math.max(MIN_RES, r * 0.75));
    p.sum = 0; p.n = 0;
  }, []);
  return [res, measure];
}
