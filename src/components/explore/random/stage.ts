// ── "Can you be random?" stage ───────────────────────────────────────────────
// Two drawings on one canvas: the presses as a path that goes down one step at a time,
// left or right, and a thousand coins falling into a histogram of the machine's scores.
// No React in here; the component says what happened.

import type { Press } from "@/lib/explore/guesser";
import { ROUND } from "@/lib/explore/coins";

const INK = "#e7e3ef", SOFT = "#a5a2ba", FAINT = "#55587a", HIT = "#f1b39c";
const NEAR = 15;                                // px a step takes while pressing
const LIGHT = 1500, FALL = 550, POUR = 3600;    // ms: lighting the path up, one coin's fall, the last coin's start

export interface CrowdWords { axis: string; you: string }

export function createStage(canvas: HTMLCanvasElement, calmMotion: boolean) {
  const c = canvas.getContext("2d")!;
  const font = (px: number) => `${px}px ${getComputedStyle(canvas).fontFamily}`;
  let w = 0, h = 0, tall = false, box = { x: 0, y: 0, w: 1, h: 1 };
  let path: Press[] = [], hits: boolean[] = [];
  let lit = false, litAt = 0;                   // whether the guesses show, and since when they light up in turn
  let view = 0;                                 // 0 = close to the last press, 1 = the whole path
  let whole = false;
  let crowd: { scores: number[]; you: number; words: CrowdWords; at: number; done: () => void } | null = null;
  let raf = 0;

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    // The words sit on the left of a wide window and at the bottom of a tall one
    tall = w < 860 && w <= h * 1.3;
    box = !tall ? { x: w * 0.48, y: h * 0.11, w: w * 0.46, h: h * 0.78 } : { x: 18, y: 66, w: w - 36, h: h * 0.47 - 66 };
    draw(performance.now());
  }

  // ── The path ───────────────────────────────────────────────────────────────

  function drawPath(now: number) {
    const xs = [0];
    path.forEach((p) => xs.push(xs[xs.length - 1] + (p ? 1 : -1)));
    const min = Math.min(...xs), max = Math.max(...xs), n = path.length;
    const mix = (a: number, b: number) => a + (b - a) * view * view * (3 - 2 * view);
    // Close: the last press stays put. Whole: everything fits, centred
    const dy = mix(NEAR, box.h / ROUND);
    const dx = mix(NEAR, Math.min((box.h / ROUND) * 3, box.w / (max - min + 2)));
    const originX = mix(box.x + box.w / 2 - xs[n] * dx, box.x + box.w / 2 - ((min + max) / 2) * dx);
    const originY = mix(Math.min(box.y + 20, box.y + box.h * 0.8 - n * dy), box.y);
    const px = (i: number) => originX + xs[i] * dx, py = (i: number) => originY + i * dy;

    c.save();
    c.beginPath(); c.rect(0, box.y - 12, w, box.h + 24); c.clip();
    c.lineJoin = "round";
    c.strokeStyle = lit ? FAINT : SOFT;
    c.lineWidth = 1.6;
    c.beginPath();
    xs.forEach((_, i) => (i ? c.lineTo(px(i), py(i)) : c.moveTo(px(i), py(i))));
    c.stroke();
    const upTo = lit ? (litAt && !calmMotion ? ((now - litAt) / LIGHT) * n : n) : 0;
    const r = Math.max(1.5, Math.min(4, dy * 0.42));
    for (let i = 1; i <= n; i++) {
      const hit = i <= upTo && hits[i - 1];
      c.fillStyle = hit ? HIT : i <= upTo ? FAINT : SOFT;
      c.beginPath(); c.arc(px(i), py(i), hit ? r * 1.25 : r * 0.8, 0, 7); c.fill();
    }
    if (!whole) {
      const now1 = lit && n ? (hits[n - 1] ? HIT : INK) : INK;
      c.fillStyle = now1;
      c.beginPath(); c.arc(px(n), py(n), 6.5, 0, 7); c.fill();
    }
    c.restore();
    return (view < 1 && whole) || (lit && upTo < n);
  }

  // ── The coins ──────────────────────────────────────────────────────────────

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

    c.strokeStyle = HIT; c.setLineDash([3, 4]);
    c.beginPath(); c.moveTo(colX(you), area.y + 26); c.lineTo(colX(you), floor); c.stroke();
    c.setLineDash([]);
    c.fillStyle = HIT; c.font = font(16);
    c.fillText(`${words.you}: ${you}`, Math.max(area.x + 34, Math.min(area.x + area.w - 34, colX(you))), area.y + 18);

    const t = calmMotion ? Infinity : now - at;
    const stacked = new Map<number, number>();
    scores.forEach((s, i) => {
      const u = Math.min(1, (t - (i / scores.length) * POUR) / FALL);
      if (u <= 0) return;
      const n = stacked.get(s) ?? 0;
      stacked.set(s, n + 1);
      const x = colX(s) + ((n % side) - (side - 1) / 2) * gap, y = floor - (Math.floor(n / side) + 0.5) * gap;
      c.fillStyle = s >= you ? HIT : INK;
      c.beginPath(); c.arc(x, area.y + (y - area.y) * u * u, gap * 0.4, 0, 7); c.fill();
    });
    return t < POUR + FALL;
  }

  // ── Frames: only while something moves ─────────────────────────────────────

  function draw(now: number) {
    c.clearRect(0, 0, w, h);
    return crowd ? drawCrowd(now) : drawPath(now);
  }
  function frame(now: number) {
    raf = 0;
    if (whole && view < 1) view = calmMotion ? 1 : Math.min(1, view + 1 / 45);
    if (draw(now)) go();
    else if (crowd) { const { done } = crowd; crowd.done = () => {}; done(); }
  }
  function go() { if (!raf) raf = requestAnimationFrame(frame); }

  const watch = new ResizeObserver(resize);
  watch.observe(canvas);
  resize();

  return {
    /** An empty path. `live`: each press shows at once whether it was guessed. */
    clear(live: boolean) { path = []; hits = []; lit = live; litAt = 0; view = 0; whole = false; crowd = null; go(); },
    press(p: Press, hit: boolean) { path.push(p); hits.push(hit); go(); },
    /** Steps back to show the whole path and lights up the presses that were guessed. */
    reveal() { whole = true; if (!lit) { lit = true; litAt = performance.now(); } go(); },
    pour(scores: number[], you: number, words: CrowdWords, done: () => void) { crowd = { scores, you, words, at: performance.now(), done }; go(); },
    destroy() { cancelAnimationFrame(raf); watch.disconnect(); },
  };
}
export type Stage = ReturnType<typeof createStage>;
