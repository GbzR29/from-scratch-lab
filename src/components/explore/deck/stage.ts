// ── "A deck against the universe" stage ──────────────────────────────────────
// Four scenes over a still backdrop: the deck laid out (cards.ts), its orders as a sky (sky.ts), a
// number being written (write) and that number plus one. No React in here.

import { DECK } from "@/lib/explore/deck";
import { backdrop, clamp, createPace, ease, fit, follow } from "../draw";
import { createCards, DEALING, type Cards } from "./cards";
import { createSky, type Sky } from "./sky";

const NIGHT = "#0d1019", INK = "#f2f0ea", ACCENT = "#ff8751";
const GATHER = 900, STEP = 1150, WRITE = 6500;   // ms
const TURN = 0.012;                             // rad/s: the sky turns very slowly

type Scene = "deck" | "sky" | "write" | "plus";

export function createStage(back: HTMLCanvasElement, canvas: HTMLCanvasElement, calmMotion: boolean, centred = false) {
  const family = getComputedStyle(canvas).fontFamily;
  let { c, w, h, dpr } = fit(canvas), quality = 1, tall = false, box = { x: 0, y: 0, w: 1, h: 1 };
  let scene: Scene = "deck", since = 0;                            // since when this scene, ms
  let order = Array.from({ length: DECK }, (_, i) => i), before = order, dealt = performance.now() - DEALING;   // it starts being dealt
  let cards: Cards | null = null, sky: Sky | null = null, turned = 0, at = 0, goal = 0, label = "";        // cards more than a deck: shown, wanted
  let raf = 0, last = 0, pull = 0;                                 // pull: how fast `at` moves, cards/s
  const pace = createPace((q) => { quality = q; resize(); });

  function resize() {
    ({ c, w, h, dpr } = fit(canvas, quality));
    // The words sit on the left of a wide window and at the bottom of a tall one
    tall = !centred && w < 860 && w <= h * 1.3;
    box = centred ? { x: 14, y: 12, w: w - 28, h: h - 24 }
      : !tall ? { x: w * 0.47, y: h * 0.1, w: w * 0.48, h: h * 0.82 } : { x: 16, y: 62, w: w - 32, h: h * 0.44 - 62 };
    sky = null; cards = null;
    backdrop(back, box.x + box.w / 2, box.y + box.h / 2, Math.min(box.w, box.h) * 0.6, [84, 58, 150], "stars");
    draw(performance.now());
  }

  function drawDeck(now: number, gone: number) {
    cards ??= createCards(family, dpr);
    return cards.draw(c, box, before, order, calmMotion ? Infinity : now - dealt, gone);
  }

  // ── The sky ────────────────────────────────────────────────────────────────

  function drawSky(seen: number) {
    const R = Math.min(box.w, box.h) / 2, x = box.x + box.w / 2, y = box.y + box.h / 2;
    sky ??= createSky(R, dpr);
    c.save();
    c.globalAlpha = seen;
    const old = sky.draw(c, at, x, y, turned);
    c.restore();
    if (centred) return;
    // Nothing behind the words
    c.globalCompositeOperation = "destination-out";
    const g = tall ? c.createLinearGradient(0, box.y + box.h - 10, 0, box.y + box.h + 60) : c.createLinearGradient(box.x - 10, 0, box.x - 130, 0);
    g.addColorStop(0, NIGHT + "00"); g.addColorStop(1, NIGHT);
    c.fillStyle = g;
    if (tall) c.fillRect(0, box.y + box.h - 10, w, h); else c.fillRect(0, 0, box.x - 10, h);
    c.globalCompositeOperation = "source-over";
    if (old && old.far > 0.6) {
      c.globalAlpha = (old.far - 0.6) / 0.4;
      const r = old.r * 1.15, up = old.y - r - 9;
      c.strokeStyle = ACCENT; c.lineWidth = 1.5;
      c.beginPath(); c.arc(old.x, old.y, r, 0, 7); c.stroke();
      c.font = `15px ${family}`; c.textAlign = "center";
      const wide = c.measureText(label).width + 14;
      c.fillStyle = NIGHT; c.fillRect(old.x - wide / 2, up - 17, wide, 23);
      c.fillStyle = ACCENT; c.fillText(label, old.x, up);
      c.globalAlpha = 1;
    }
  }

  // ── The number being written ───────────────────────────────────────────────

  function drawZeros(u: number) {
    // Smaller and smaller, until there is no more room on the screen
    const size = Math.exp(Math.log(Math.min(box.w, box.h) * 0.42) * (1 - u) + Math.log(3) * u);
    const dx = size * 0.66, dy = size * 1.18, cols = Math.max(1, Math.floor(box.w / dx)), rows = Math.max(1, Math.floor(box.h / dy));
    c.textAlign = "center"; c.textBaseline = "middle";
    c.font = `${size}px ${family}`;
    const line = "0".repeat(cols);
    // A whole line is one string: letterSpacing gives it the same step as the single digits
    const gap = dx - c.measureText("0").width;
    c.textAlign = "left";
    c.letterSpacing = `${gap}px`;
    const x = box.x + (box.w - cols * dx) / 2 + gap / 2, y = box.y + (box.h - rows * dy) / 2 + dy / 2;
    c.fillStyle = INK; c.globalAlpha = 0.85;
    for (let r = 0; r < rows; r++) c.fillText(r ? line : line.slice(1), x + (r ? 0 : dx), y + r * dy);
    c.globalAlpha = 1; c.fillStyle = ACCENT; c.fillText("1", x, y);
    c.letterSpacing = "0px"; c.textBaseline = "alphabetic";
  }

  function drawPlus(u: number) {
    const size = Math.min(box.w / 8.2, box.h / 3), y = box.y + box.h / 2, x = box.x + box.w / 2;
    c.font = `${size}px ${family}`; c.textAlign = "center"; c.textBaseline = "middle";
    ["1", "0", "0", "0", "…", "0", "0", "0", "0"].forEach((d, i, all) => {
      const px = x + (i - (all.length - 1) / 2) * size * 0.86, final = i === all.length - 1;
      c.fillStyle = INK; c.globalAlpha = final ? 1 - u : 1;
      c.fillText(d, px, y - (final ? u * size * 0.5 : 0));
      if (!final) return;
      c.fillStyle = ACCENT; c.globalAlpha = u;
      c.fillText("1", px, y + (1 - u) * size * 0.5);
    });
    c.globalAlpha = 1; c.textBaseline = "alphabetic";
  }

  // ── Frames: only while something moves ─────────────────────────────────────

  function draw(now: number): boolean {
    c.clearRect(0, 0, w, h);
    const past = (ms: number) => (calmMotion ? 1 : clamp((now - since) / ms));
    if (scene === "deck") return drawDeck(now, 0);
    if (scene === "sky") {
      const u = past(GATHER);
      drawSky(clamp(u * 1.6 - 0.6));
      if (u < 1 && at === 0) drawDeck(now, ease(clamp(u * 1.4)));
      return !calmMotion || at !== goal;
    }
    if (scene === "write") { const u = past(WRITE); drawZeros(u); return u < 1; }
    const u = past(700); drawPlus(ease(u)); return u < 1;
  }
  function frame(now: number) {
    raf = 0;
    const real = now - last, dt = Math.max(0, Math.min(50, real)); last = now;
    pace(real);
    if (scene === "sky") turned += (TURN * dt) / 1000;
    if (at !== goal) {
      // Picks up speed instead of jumping to it when several cards are asked for
      const way = goal - at;
      pull += ((1000 / STEP) * Math.max(1, Math.abs(way) * 1.4) - pull) * follow(dt / 1000, 0.12);
      const step = (pull * dt) / 1000;
      at = calmMotion || Math.abs(way) <= step ? goal : at + Math.sign(way) * step;
    } else pull = 0;
    if (draw(now)) go();
  }
  function go() { if (!raf) { raf = requestAnimationFrame(frame); } }
  function wake() { if (!raf) last = performance.now(); go(); }
  function show(next: Scene) { if (scene !== next) { scene = next; since = performance.now(); } wake(); }

  const watch = new ResizeObserver(resize);
  watch.observe(canvas);
  resize();
  wake();

  return {
    deal(next: number[]) { before = order; order = next; dealt = performance.now(); show("deck"); },
    /** The orders of 52 + `extra` cards. */
    sky(extra: number) { goal = extra; show("sky"); },
    /** The words beside the ring around everything there was before the last card. */
    name(text: string) { label = text; wake(); },
    write() { show("write"); },
    plus() { show("plus"); },
    destroy() { cancelAnimationFrame(raf); watch.disconnect(); },
  };
}
export type Stage = ReturnType<typeof createStage>;
