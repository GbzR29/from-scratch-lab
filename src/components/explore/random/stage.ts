// ── "Can you be random?" stage ───────────────────────────────────────────────
// Two drawings on one canvas: the presses as a path that goes down one step at a time,
// left or right, with the ways it could go on below it (futures.ts), and a thousand
// coins falling into a histogram of the machine's scores. No React in here; the
// component says what happened.

import type { Press } from "@/lib/explore/guesser";
import { ROUND } from "@/lib/explore/coins";
import { backdrop, ball, clamp, CORAL, createPace, ease, fit, follow, halo, IVORY, mix, NIGHT, rgba, type RGB } from "../draw";
import { createFutures, type Grid } from "./futures";

const SOFT = "#a9adbf", FAINT = "#464b62", DIM: RGB = [118, 122, 150];
const LIGHT = 1700, BACK = 900, FALL = 620, POUR = 3600;  // ms: lighting the path up, stepping back, one coin's fall, the last coin's start

export interface CrowdWords { axis: string; you: string }

export function createStage(back: HTMLCanvasElement, canvas: HTMLCanvasElement, calmMotion: boolean, centred = false) {
  const family = getComputedStyle(canvas).fontFamily, font = (px: number) => `${px}px ${family}`;
  let { c, w, h, dpr } = fit(canvas), quality = 1;
  let tall = false, box = { x: 0, y: 0, w: 1, h: 1 }, near = 15;      // near: px a step takes while pressing
  let xs = [0], hits: boolean[] = [];                                 // where the path is after each press
  let head = 0;                                 // how much of the path is drawn: runs after the last press
  let lit = false, litAt = 0;                   // whether the guesses show, and since when they light up in turn
  let whole = 0;                                // since when the view steps back to the whole path; 0 = close
  let crowd: { scores: number[]; you: number; words: CrowdWords; at: number; done: () => void } | null = null;
  let raf = 0, last = 0;
  const futures = createFutures(calmMotion);
  const pace = createPace((q) => { quality = q; ({ c, w, h, dpr } = fit(canvas, q)); });

  function resize() {
    ({ c, w, h, dpr } = fit(canvas, quality));
    // The words sit on the left of a wide window and at the bottom of a tall one
    tall = !centred && w < 860 && w <= h * 1.3;
    box = centred ? { x: 12, y: 10, w: w - 24, h: h - 20 }
      : !tall ? { x: w * 0.48, y: h * 0.09, w: w * 0.46, h: h * 0.82 } : { x: 18, y: 66, w: w - 36, h: h * 0.47 - 66 };
    near = Math.max(8, Math.min(17, box.h / 40));
    backdrop(back, box.x + box.w / 2, box.y + box.h * 0.45, Math.min(box.w, box.h) * 0.56, [92, 62, 168], "stars");
    draw(performance.now());
  }

  // ── The path ───────────────────────────────────────────────────────────────

  function drawPath(now: number) {
    const n = xs.length - 1, i0 = Math.min(n, Math.floor(head)), part = head - i0;
    const headX = xs[i0] + ((xs[i0 + 1] ?? xs[i0]) - xs[i0]) * part;
    const min = Math.min(...xs), max = Math.max(...xs);
    const view = !whole ? 0 : calmMotion ? 1 : ease(clamp((now - whole) / BACK)), to = (a: number, b: number) => a + (b - a) * view;
    // Close: the end of the path stays put. Whole: everything fits, centred
    const dy = to(near, box.h / ROUND);
    const dx = to(near, Math.min((box.h / ROUND) * 3, box.w / (max - min + 2)));
    const originX = to(box.x + box.w / 2 - headX * dx, box.x + box.w / 2 - ((min + max) / 2) * dx);
    const originY = to(Math.min(box.y + 20, box.y + box.h * 0.45 - head * dy), box.y);
    const grid: Grid = { px: (x) => originX + x * dx, py: (i) => originY + i * dy, bottom: box.y + box.h };
    const { px, py } = grid;

    c.save();
    c.beginPath(); c.rect(tall || centred ? 0 : box.x - 24, box.y - 14, w, box.h + 28); c.clip();
    futures.draw(c, now, n, xs[n], 1 - view, grid);

    c.lineJoin = c.lineCap = "round";
    const line = new Path2D(), first = Math.max(0, Math.floor((box.y - originY) / dy) - 1);
    line.moveTo(px(xs[first] ?? 0), py(first));
    for (let i = first + 1; i <= i0; i++) line.lineTo(px(xs[i]), py(i));
    line.lineTo(px(headX), py(head));
    const strength = lit ? 0.45 : 1;
    c.strokeStyle = rgba(IVORY, 0.1 * strength); c.lineWidth = 8; c.stroke(line);
    c.strokeStyle = rgba(mix(IVORY, DIM, lit ? 0.75 : 0.12)); c.lineWidth = 2; c.stroke(line);

    const upTo = lit ? (litAt && !calmMotion ? ((now - litAt) / LIGHT) * n : n) : 0;
    const r = Math.max(1.6, Math.min(4.6, dy * 0.42));
    for (let i = Math.max(1, first); i <= Math.min(n, i0 + (part > 0.98 ? 1 : 0)); i++) {
      const hit = i <= upTo && hits[i - 1], x = px(xs[i]), y = py(i);
      if (hit) {
        const flash = litAt ? clamp(1 - (upTo - i) / 7) : 0;               // brighter as it lights up
        halo(c, x, y, r * (4.5 + 5 * flash), CORAL, 0.35 + 0.5 * flash);
        ball(c, x, y, r * (1.2 + 0.7 * flash), CORAL);
      } else {
        c.fillStyle = rgba(i <= upTo ? DIM : IVORY, i <= upTo ? 0.8 : 0.9);
        c.beginPath(); c.arc(x, y, r * 0.72, 0, 7); c.fill();
      }
    }
    if (view < 1) {
      const color = lit && n && hits[n - 1] ? CORAL : IVORY, x = px(headX), y = py(head);
      c.globalAlpha = 1 - view;
      halo(c, x, y, 34, color, 0.5);
      ball(c, x, y, 7, color);
    }
    c.restore();
    return !calmMotion && (view < 1 || (lit && litAt > 0 && upTo < n + 7));
  }

  // ── The coins ──────────────────────────────────────────────────────────────

  /** A coin of radius r, drawn once and stamped a thousand times. */
  function coin(r: number, color: RGB) {
    const el = document.createElement("canvas"), side = Math.ceil(2 * r * dpr) + 2, k = el.getContext("2d")!;
    el.width = el.height = side;
    ball(k, side / 2, side / 2, r * dpr, color);
    return (x: number, y: number) => c.drawImage(el, x - side / dpr / 2, y - side / dpr / 2, side / dpr, side / dpr);
  }

  function drawCrowd(now: number) {
    const area = tall ? { ...box, h: h * 0.42 - box.y } : box;     // the last words are the longest
    const { scores, you, words, at } = crowd!;
    const lo = Math.min(30, you - 3, ...scores), hi = Math.max(70, you + 3, ...scores);
    const counts = new Map<number, number>();
    scores.forEach((s) => counts.set(s, (counts.get(s) ?? 0) + 1));
    const peak = Math.max(...counts.values());
    const floor = area.y + area.h - 44, room = area.h - 44 - 46;
    const cell = area.w / (hi - lo + 1);
    // Dots side by side in each column, as many as make square cells
    const side = Math.max(1, Math.floor(cell / Math.sqrt((cell * room) / peak)));
    const gap = Math.min(cell / side, room / Math.ceil(peak / side));
    const colX = (s: number) => area.x + (s - lo + 0.5) * cell;

    c.strokeStyle = FAINT; c.lineWidth = 1;
    c.beginPath(); c.moveTo(area.x, floor + 3); c.lineTo(area.x + area.w, floor + 3); c.stroke();
    c.fillStyle = SOFT; c.textAlign = "center"; c.font = font(13);
    for (let s = Math.ceil(lo / 10) * 10; s <= hi; s += 10) c.fillText(String(s), colX(s), floor + 21);
    c.fillText(words.axis, area.x + area.w / 2, floor + 41);

    halo(c, colX(you), floor, cell * 5, CORAL, 0.28);
    c.strokeStyle = rgba(CORAL); c.setLineDash([3, 4]);
    c.beginPath(); c.moveTo(colX(you), area.y + 26); c.lineTo(colX(you), floor); c.stroke();
    c.setLineDash([]);
    c.fillStyle = rgba(CORAL); c.font = font(16);
    c.fillText(`${words.you}: ${you}`, Math.max(area.x + 34, Math.min(area.x + area.w - 34, colX(you))), area.y + 18);

    const t = calmMotion ? Infinity : now - at;
    const stacked = new Map<number, number>(), r = gap * 0.44, above = coin(r, CORAL), below = coin(r, mix(IVORY, NIGHT, 0.1));
    scores.forEach((s, i) => {
      const u = Math.min(1, (t - (i / scores.length) * POUR) / FALL);
      if (u <= 0) return;
      const n = stacked.get(s) ?? 0;
      stacked.set(s, n + 1);
      const x = colX(s) + ((n % side) - (side - 1) / 2) * gap, y = floor - (Math.floor(n / side) + 0.5) * gap;
      c.globalAlpha = Math.min(1, u * 5);
      (s >= you ? above : below)(x, area.y + (y - area.y) * u * u);
    });
    c.globalAlpha = 1;
    return t < POUR + FALL;
  }

  // ── Frames: only while something moves ─────────────────────────────────────

  function draw(now: number) {
    c.clearRect(0, 0, w, h);
    return crowd ? drawCrowd(now) : drawPath(now);
  }
  function frame(now: number) {
    raf = 0;
    const n = xs.length - 1, real = now - last;
    last = now;
    pace(real);
    head = calmMotion || n - head < 0.004 ? n : head + (n - head) * follow(Math.max(0, Math.min(0.05, real / 1000)), 0.05);
    if (draw(now)) go();
    else if (crowd) { const { done } = crowd; crowd.done = () => {}; done(); }
  }
  function go() { if (!raf) raf = requestAnimationFrame(frame); }

  futures.restart(performance.now());
  const watch = new ResizeObserver(resize);
  watch.observe(canvas);
  resize();
  go();

  return {
    /** An empty path. `live`: each press shows at once whether it was guessed. */
    clear(live: boolean) { xs = [0]; hits = []; head = 0; lit = live; litAt = whole = 0; crowd = null; futures.restart(performance.now()); go(); },
    press(p: Press, hit: boolean) {
      const n = xs.length - 1;
      futures.press(p, n, xs[n], performance.now());
      xs.push(xs[n] + (p ? 1 : -1));
      hits.push(hit);
      go();
    },
    /** Steps back to show the whole path and lights up the presses that were guessed. */
    reveal() { whole = performance.now(); if (!lit) { lit = true; litAt = whole + 300; } go(); },
    pour(scores: number[], you: number, words: CrowdWords, done: () => void) { crowd = { scores, you, words, at: performance.now(), done }; go(); },
    destroy() { cancelAnimationFrame(raf); watch.disconnect(); },
  };
}
export type Stage = ReturnType<typeof createStage>;
