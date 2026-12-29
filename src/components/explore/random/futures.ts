// ── What could come next ─────────────────────────────────────────────────────
// A few dozen ways the rest of the path could go, each one a row of fair coins, drawn
// as faint light: where many agree it is brighter. Every press puts out the half that
// went the other way, and others start from where the path is now.

import { ROUND } from "@/lib/explore/coins";
import type { Press } from "@/lib/explore/guesser";
import { clamp, rgba, VIOLET } from "../draw";

const HOW_MANY = 46, FADE = 520, BREATH = 120;       // ms: one appearing or going out, and between two replaced while nobody presses

interface Way { steps: Int8Array; at: number }
interface Gone extends Way { n: number; x: number }

export interface Grid { px: (x: number) => number; py: (i: number) => number; bottom: number }

const toss = (): Int8Array => Int8Array.from({ length: ROUND }, () => (Math.random() < 0.5 ? -1 : 1));

export function createFutures(still: boolean) {
  let live: Way[] = [], gone: Gone[] = [], breathed = 0;

  function trace(c: CanvasRenderingContext2D, { steps }: Way, n: number, x: number, g: Grid) {
    c.beginPath();
    c.moveTo(g.px(x), g.py(n));
    for (let i = n, at = x; i < ROUND; i++) {
      at += steps[i];
      const y = g.py(i + 1);
      c.lineTo(g.px(at), y);
      if (y > g.bottom) break;
    }
    c.stroke();
  }

  return {
    restart(now: number) { gone = []; live = Array.from({ length: HOW_MANY }, (_, i) => ({ steps: toss(), at: now + i * 12 })); },
    /** The press after `n` others, made with the path at `x`. */
    press(p: Press, n: number, x: number, now: number) {
      live = live.map((w) => {
        if (w.steps[n] === (p ? 1 : -1)) return w;
        if (!still) gone.push({ steps: w.steps, at: now, n, x });
        return { steps: toss(), at: now };
      });
    },
    draw(c: CanvasRenderingContext2D, now: number, n: number, x: number, seen: number, g: Grid) {
      gone = gone.filter((w) => now - w.at < FADE);
      if (!still && now - breathed > BREATH && live.length) {
        breathed = now;
        const i = Math.floor(Math.random() * live.length);
        gone.push({ ...live[i], at: now, n, x });
        live[i] = { steps: toss(), at: now };
      }
      if (seen <= 0 || n >= ROUND) return;
      const from = g.py(n), fade = c.createLinearGradient(0, from, 0, Math.max(from + 1, g.bottom));
      fade.addColorStop(0, rgba(VIOLET, 0.42)); fade.addColorStop(0.45, rgba(VIOLET, 0.2)); fade.addColorStop(1, rgba(VIOLET, 0));
      c.save();
      c.globalCompositeOperation = "lighter";
      c.strokeStyle = fade; c.lineWidth = 1.2; c.lineJoin = "round";
      for (const w of live) { c.globalAlpha = seen * (still ? 1 : clamp((now - w.at) / FADE)); if (c.globalAlpha > 0) trace(c, w, n, x, g); }
      for (const w of gone) { c.globalAlpha = seen * (1 - clamp((now - w.at) / FADE)); trace(c, w, w.n, w.x, g); }
      c.restore();
    },
  };
}
