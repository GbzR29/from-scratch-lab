// ── "Inside the GPU" stage ───────────────────────────────────────────────────
// Moves along the pipeline (`t`, see view.ts), draws the moment and answers the pointer
// and the keyboard on the drawing. The numbers come from lib/gpu. No React in here.

import { run as runPipeline, solve, startScene } from "@/lib/gpu/pipeline";
import type { Pt } from "@/lib/gpu/raster";
import { backdrop, createPace, fit } from "../draw";
import { drawGeometry, shownAt } from "./geometry";
import { drawMemory, drawReads, floatAt } from "./memory";
import { drawPicked, drawPixels } from "./pixels";
import { frameAt, fromScreen, type Picked, type View } from "./view";

export const LAST = 6;
const PASS = 1.9, REST = 1.7, LOOP_REST = 2.6;  // s: from one stage to the next, on each stage, on the last one of a preview
const REACH = 1.6;                              // how far a vertex can be dragged, in its own coordinates

export interface Reports {
  at: (t: number, playing: boolean) => void;
  vertex: (i: number, p: Pt) => void;
  pick: (what: Partial<Picked>) => void;
}

export function createStage(back: HTMLCanvasElement, front: HTMLCanvasElement, calm: boolean, on?: Reports) {
  const first = startScene();
  const v: View = {
    ...fit(front), font: getComputedStyle(front).fontFamily, scene: first, run: runPipeline(first),
    picked: { float: 0, vertex: 0, pixel: { i: 16, j: 9 } }, t: on ? LAST : 3, number: (x) => x.toFixed(2), bare: true,
  };
  let quality = 1, raf = 0, last = 0, goal = v.t, speed = 1, rate = 1, playing = false, loop = false, rest = 0;
  let shown: (Pt | null)[] = [];
  const pace = createPace((q) => { quality = q; resize(); });

  function resize() {
    const { c, w, h } = fit(front, quality);
    Object.assign(v, { c, w, h });
    const a = back.getBoundingClientRect(), b = front.getBoundingClientRect();
    backdrop(back, b.left - a.left + b.width / 2, b.top - a.top + b.height / 2, Math.min(b.width, b.height) * 0.62, [48, 72, 140], "plain");
    draw();
  }
  function draw() {
    v.c.clearRect(0, 0, v.w, v.h);
    drawMemory(v);
    drawPixels(v);
    shown = drawGeometry(v);
    drawReads(v, shown.map((p) => p ?? { x: v.w / 2, y: v.h }));
    drawPicked(v, shown);
  }

  // ── Along the pipeline ─────────────────────────────────────────────────────

  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  function frame(now: number) {
    raf = 0;
    const real = now - last, dt = Math.max(0, Math.min(0.05, real / 1000));
    last = now;
    pace(real);
    if (v.t !== goal) {
      const way = goal - v.t, step = (speed * rate * dt) / PASS;
      v.t = calm || Math.abs(way) <= step ? goal : v.t + Math.sign(way) * step;
      rest = 0;
    } else if (playing) {
      rest += dt * rate;
      if (v.t >= LAST) {
        if (!loop) playing = false;
        else if (rest > LOOP_REST) { v.t = 0; goal = 0; rest = 0; }
      } else if (rest > REST) goal = Math.floor(v.t + 1e-6) + 1;
    }
    draw();
    on?.at(v.t, playing);
    if (v.t !== goal || playing) raf = requestAnimationFrame(frame);
  }
  /** To a stage. A long way is covered faster than one stage at a time. */
  function go(to: number) {
    goal = to;
    speed = Math.max(1, Math.sqrt(Math.abs(to - v.t)));
    wake();
  }

  // ── On the drawing ─────────────────────────────────────────────────────────

  let held: { vertex: number; dx: number; dy: number } | "pixel" | null = null;
  const where = (e: PointerEvent) => { const r = front.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  function vertexAt(p: Pt, reach: number) {
    if (v.t < 0.95) return null;
    let best: number | null = null, d = reach;
    shown.forEach((q, i) => { const far = q ? Math.hypot(q.x - p.x, q.y - p.y) : Infinity; if (far < d) { d = far; best = i; } });
    return best as number | null;
  }
  function pixelAt(p: Pt) {
    const q = fromScreen(frameAt(v), p.x, p.y), i = Math.floor(((q.x + 1) / 2) * v.run.width), j = Math.floor(((q.y + 1) / 2) * v.run.height);
    return v.t >= 3.5 && i >= 0 && j >= 0 && i < v.run.width && j < v.run.height ? { i, j } : null;
  }
  /** Finds the numbers in memory that put the vertex there, through whatever the shader does. */
  function place(i: number, goalAt: Pt) {
    const now = v.run.pos[i].v, limit = (x: number) => Math.max(-REACH, Math.min(REACH, x));
    const p = solve((q) => shownAt(v, [q.x, q.y, now[2]]), goalAt, { x: now[0], y: now[1] });
    if (p) on!.vertex(i, { x: limit(p.x), y: limit(p.y) });
  }

  const down = (e: PointerEvent) => {
    const p = where(e), i = vertexAt(p, e.pointerType === "mouse" ? 20 : 32);
    if (i !== null) {
      const q = shown[i]!;
      held = { vertex: i, dx: q.x - p.x, dy: q.y - p.y };
      on!.pick({ vertex: i });
    } else if (v.t < 1.3) {
      const k = floatAt(v, v.scene.bytes.length, p.x, p.y);
      if (k !== null) on!.pick({ float: k });
    } else {
      const pixel = pixelAt(p);
      if (pixel) { held = "pixel"; on!.pick({ pixel }); }
    }
    if (held) front.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    const p = where(e);
    if (held === "pixel") { const pixel = pixelAt(p); if (pixel) on!.pick({ pixel }); }
    else if (held) place(held.vertex, fromScreen(frameAt(v), p.x + held.dx, p.y + held.dy));
    front.style.cursor = held && held !== "pixel" ? "grabbing" : vertexAt(p, 20) !== null ? "grab"
      : (v.t < 1.3 ? floatAt(v, v.scene.bytes.length, p.x, p.y) !== null : pixelAt(p)) ? "pointer" : "";
  };
  const up = () => { held = null; };
  const key = (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const { float, vertex, pixel } = v.picked;
    if (v.t >= 1.5 && v.t < 3.5 && /^[123]$/.test(e.key)) { on!.pick({ vertex: Number(e.key) - 1 }); return; }
    const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!by) return;
    e.preventDefault();
    const within = (x: number, most: number) => Math.max(0, Math.min(most, x));
    if (v.t < 1.5) on!.pick({ float: within(float + by[0] - by[1] * 6, v.scene.bytes.length / 4 - 1) });
    else if (v.t < 3.5) { const q = shownAt(v, v.run.pos[vertex].v); place(vertex, { x: q.x + by[0] * 0.03, y: q.y + by[1] * 0.03 }); }
    else on!.pick({ pixel: { i: within(pixel.i + by[0], v.run.width - 1), j: within(pixel.j + by[1], v.run.height - 1) } });
  };
  if (on) {
    front.addEventListener("pointerdown", down);
    front.addEventListener("pointermove", move);
    front.addEventListener("pointerup", up);
    front.addEventListener("pointercancel", up);
    front.addEventListener("keydown", key);
  }

  const watch = new ResizeObserver(resize);
  watch.observe(front);
  resize();

  return {
    /** What to draw: new numbers show at once, wherever the drawing is. */
    set(next: Pick<View, "scene" | "run" | "picked" | "number" | "bare">) { Object.assign(v, next); draw(); },
    go(to: number) { playing = false; go(to); },
    seek(to: number) { playing = false; v.t = goal = to; draw(); on?.at(to, false); },
    play(yes: boolean) {
      playing = yes; rest = REST;                                // it leaves at once
      speed = 1;
      if (yes) { if (v.t >= LAST) v.t = goal = 0; wake(); } else { goal = v.t; on?.at(v.t, false); }
    },
    pace(x: number) { rate = x; },
    /** Says where it is, for a timeline that has just appeared. */
    tell() { on?.at(v.t, playing); },
    /** Again and again, for a preview. */
    loop() { loop = playing = true; goal = 4; wake(); },
    destroy() {
      cancelAnimationFrame(raf); watch.disconnect();
      front.removeEventListener("pointerdown", down);
      front.removeEventListener("pointermove", move);
      front.removeEventListener("pointerup", up);
      front.removeEventListener("pointercancel", up);
      front.removeEventListener("keydown", key);
    },
  };
}
export type Stage = ReturnType<typeof createStage>;
