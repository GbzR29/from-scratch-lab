// ── "A deck against the universe" stage ──────────────────────────────────────
// One canvas, four scenes: the deck laid out (deal), its orders as a sky (sky.ts), a
// number being written (write) and that number plus one. No React in here.

import { DECK } from "@/lib/explore/deck";
import { createSky, type Sky } from "./sky";

const NIGHT = "#14151f", INK = "#e7e3ef", FAINT = "#55587a", ACCENT = "#f1b39c";
const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const SUITS = ["♠", "♥", "♣", "♦"].map((s) => s + "\uFE0E");       // text, never emoji
const FLY = 620, SPREAD = 420, GATHER = 900, STEP = 1150, WRITE = 6500;   // ms

type Scene = "deck" | "sky" | "write" | "plus";
const ease = (u: number) => u * u * (3 - 2 * u);
const clamp = (u: number) => Math.max(0, Math.min(1, u));

export function createStage(canvas: HTMLCanvasElement, calmMotion: boolean) {
  const c = canvas.getContext("2d")!;
  const family = getComputedStyle(canvas).fontFamily;
  let w = 0, h = 0, dpr = 1, tall = false, box = { x: 0, y: 0, w: 1, h: 1 };
  let scene: Scene = "deck", since = 0;                            // since when this scene, ms
  let order = Array.from({ length: DECK }, (_, i) => i), before = order, dealt = -1e9;
  let sky: Sky | null = null, at = 0, goal = 0, label = "";        // cards more than a deck: shown, wanted
  let raf = 0, last = 0;

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    // The words sit on the left of a wide window and at the bottom of a tall one
    tall = w < 860 && w <= h * 1.3;
    box = !tall ? { x: w * 0.47, y: h * 0.1, w: w * 0.48, h: h * 0.82 } : { x: 16, y: 62, w: w - 32, h: h * 0.44 - 62 };
    sky = null;
    draw(performance.now());
  }

  // ── The deck ───────────────────────────────────────────────────────────────

  function drawDeck(now: number, gone: number) {
    // As many columns as give the biggest cards
    let cols = 13, cw = 0;
    for (let k = 7; k <= 18; k++) {
      const size = Math.min(box.w / k, box.h / Math.ceil(DECK / k) / 1.42);
      if (size > cw) { cw = size; cols = k; }
    }
    const rows = Math.ceil(DECK / cols), ch = cw * 1.42;
    const left = box.x + (box.w - cols * cw) / 2, top = box.y + (box.h - rows * ch) / 2;
    const slot = (i: number) => [left + ((i % cols) + 0.5) * cw, top + (Math.floor(i / cols) + 0.5) * ch];
    const mx = box.x + box.w / 2, my = box.y + box.h / 2;
    const from = new Map(before.map((card, i) => [card, i]));
    let moving = false;
    c.textAlign = "center"; c.textBaseline = "middle";
    order.forEach((card, i) => {
      const u = calmMotion ? 1 : clamp((now - dealt - (i / DECK) * SPREAD) / FLY);
      if (u < 1) moving = true;
      const [ax, ay] = slot(from.get(card)!), [bx, by] = slot(i), s = ease(u), pull = Math.sin(Math.PI * s) * 0.35;
      let x = ax + (bx - ax) * s, y = ay + (by - ay) * s;
      x += (mx - x) * Math.max(pull, gone); y += (my - y) * Math.max(pull, gone);
      const red = Math.floor(card / 13) % 2 === 1, k = 1 - 0.8 * gone, W = cw * 0.86 * k, H = ch * 0.88 * k;
      c.globalAlpha = 1 - gone;
      c.fillStyle = "#20222f"; c.strokeStyle = FAINT; c.lineWidth = 1;
      c.beginPath(); c.roundRect(x - W / 2, y - H / 2, W, H, W * 0.1); c.fill(); c.stroke();
      c.fillStyle = red ? ACCENT : INK;
      c.font = `500 ${W * 0.42}px ${family}`; c.fillText(RANKS[card % 13], x, y - H * 0.19);
      c.font = `${W * 0.46}px ${family}`; c.fillText(SUITS[Math.floor(card / 13)], x, y + H * 0.21);
    });
    c.globalAlpha = 1; c.textBaseline = "alphabetic";
    return moving;
  }

  // ── The sky ────────────────────────────────────────────────────────────────

  function drawSky(seen: number) {
    const R = Math.min(box.w, box.h) / 2, x = box.x + box.w / 2, y = box.y + box.h / 2;
    sky ??= createSky(R, dpr);
    c.save();
    c.globalAlpha = seen;
    const old = sky.draw(c, at, x, y);
    c.restore();
    // Dark again behind the words
    const g = tall ? c.createLinearGradient(0, box.y + box.h - 10, 0, box.y + box.h + 60) : c.createLinearGradient(box.x - 10, 0, box.x - 130, 0);
    g.addColorStop(0, NIGHT + "00"); g.addColorStop(1, NIGHT);
    c.fillStyle = g;
    if (tall) c.fillRect(0, box.y + box.h - 10, w, h); else c.fillRect(0, 0, box.x - 10, h);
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
      return u < 1 || at !== goal;
    }
    if (scene === "write") { const u = past(WRITE); drawZeros(u); return u < 1; }
    const u = past(700); drawPlus(ease(u)); return u < 1;
  }
  function frame(now: number) {
    raf = 0;
    const dt = Math.min(50, now - last); last = now;
    if (at !== goal) {
      const way = goal - at, step = (dt / STEP) * Math.max(1, Math.abs(way) * 1.4);
      at = calmMotion || Math.abs(way) <= step ? goal : at + Math.sign(way) * step;
    }
    if (draw(now)) go();
  }
  function go() { if (!raf) { raf = requestAnimationFrame(frame); } }
  function wake() { if (!raf) last = performance.now(); go(); }
  function show(next: Scene) { if (scene !== next) { scene = next; since = performance.now(); } wake(); }

  const watch = new ResizeObserver(resize);
  watch.observe(canvas);
  resize();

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
