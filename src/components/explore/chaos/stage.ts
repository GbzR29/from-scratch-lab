// ── Chaos stage ──────────────────────────────────────────────────────────────
// Runs the pendulums (lib/explore/recording.ts) and draws them (pendulums.ts) on top of
// a still backdrop. No React in here; the component gives the phases and gets the
// numbers back through `on`. Time can be paused, slowed and dragged back.

import { createRecording, type Recording } from "@/lib/explore/recording";
import { backdrop, clamp, createPace, ease, fit, follow } from "../draw";
import { drawArms, drawDial, drawParting, drawTrails, type Place } from "./pendulums";

const SLOW_FOR = 0.7, SLOW_SPEED = 0.3;         // s of the pendulums' own time, ×: slow motion as the split shows
const STOP_AFTER = 90, STOP_CROWD = 40, LONGEST = 120;   // s after parting, so a forgotten tab rests; and in all
const GLIDE = 700;                              // ms to go from one pose to another

export interface Pose { a: number; b: number }

export interface StageEvents {
  tick: (time: number, gap: number) => void;
  parted: (time: number) => void;
  /** Every frame while it runs: height of the first and last tips, −2 (top) … 2. */
  tips: (first: number, last: number) => void;
  /** The instant shown, how far the run has gone, and whether time is passing. */
  time?: (time: number, end: number, playing: boolean) => void;
}

export interface StageOptions {
  /** Neither slow motion nor gliding. */
  calm?: boolean;
  /** Alone in its box, as on a card, not beside the words. */
  centred?: boolean;
}

export function createStage(back: HTMLCanvasElement, front: HTMLCanvasElement, on: StageEvents, { calm = false, centred = false }: StageOptions = {}) {
  let { c, w, h } = fit(front);
  let place: Place = { cx: 0, cy: 0, L: 100 }, quality = 1;
  let pose: Pose = { a: (120 * Math.PI) / 180, b: (120 * Math.PI) / 180 };
  let rec: Recording | null = null;             // null = aiming
  let now = new Float32Array(4);                // θ₁, θ₂ of everybody, as drawn
  let time = 0, end = 0, raf = 0, last = 0, lastTick = 0, speed = 1, rate = 1;
  let playing = false, told = false;
  let glide: { from: Float32Array; to: Float32Array; at: number; then: () => void } | null = null;
  const pace = createPace((q) => { quality = q; ({ c, w, h } = fit(front, q)); });

  // ── Size ───────────────────────────────────────────────────────────────────

  function resize() {
    ({ c, w, h } = fit(front, quality));
    // The words sit on the left of a wide window and at the bottom of a tall one
    const wide = w >= 860 || w > h * 1.3;
    place = centred ? { cx: w * 0.5, cy: h * 0.5, L: Math.min(w, h) * 0.225 }
      : wide ? { cx: w * 0.68, cy: h * 0.475, L: Math.min(w * 0.29, h * 0.395) / 2 }
      : { cx: w * 0.5, cy: h * 0.275, L: Math.min(w * 0.42, h * 0.19) / 2 };
    backdrop(back, place.cx, place.cy, place.L * 2, [44, 84, 128], "dots");
    drawDial(back.getContext("2d")!, place);
    draw();
  }

  // ── Drawing ────────────────────────────────────────────────────────────────

  const aimed = () => Float32Array.of(pose.a, pose.b, pose.a, pose.b);

  function draw() {
    c.clearRect(0, 0, w, h);
    if (glide) { drawArms(c, now, place); return; }
    if (rec) {
      rec.pose(time, now);
      drawTrails(c, rec, time, now, place, quality);
      if (rec.partedAt !== null) drawParting(c, now, place, time - rec.partedAt);
      drawArms(c, now, place);
      return;
    }
    now = aimed();
    drawArms(c, now, place);
    // Rings: these two can be dragged
    c.strokeStyle = "rgba(231,227,239,0.5)";
    c.lineWidth = 1.5;
    c.setLineDash([4, 5]);
    for (const [x, y] of bobs()) { c.beginPath(); c.arc(x, y, 24, 0, 7); c.stroke(); }
    c.setLineDash([]);
  }

  // ── Loop ───────────────────────────────────────────────────────────────────

  function go() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  function frame(at: number) {
    raf = 0;
    const real = at - last, dt = Math.max(0, Math.min(0.05, real / 1000));      // a hidden tab simply waits
    last = at;
    if (glide) {
      const { from, to, then } = glide, u = clamp((at - glide.at) / GLIDE);
      now = from.map((v, i) => v + (to[i] - v) * ease(u));
      if (u >= 1) { glide = null; then(); return; }
      draw();
      raf = requestAnimationFrame(frame);
      return;
    }
    if (!rec || !playing) return;
    pace(real);
    const slowed = !calm && rec.showsAt !== null && time >= rec.showsAt && time < rec.showsAt + SLOW_FOR;
    speed += ((slowed ? SLOW_SPEED : 1) - speed) * follow(dt, 0.16);
    time += dt * speed * rate;
    rec.reach(time);
    end = Math.max(end, time);
    draw();

    const d = rec.gap(time), n = now.length;
    on.tips(-Math.cos(now[0]) - Math.cos(now[1]), -Math.cos(now[n - 2]) - Math.cos(now[n - 1]));
    if (at - lastTick > 60) { lastTick = at; on.tick(time, d); }
    if (!told && rec.partedAt !== null && time >= rec.partedAt) { told = true; on.tick(rec.partedAt, d); on.parted(rec.partedAt); }
    if (time >= limit()) playing = false;
    on.time?.(time, end, playing);
    if (playing) raf = requestAnimationFrame(frame);
  }
  const limit = () => Math.min(LONGEST, rec?.partedAt != null ? rec.partedAt + (rec.count > 2 ? STOP_CROWD : STOP_AFTER) : LONGEST);

  /** Moves what is drawn to the chosen pose, then goes on. */
  function toPose(then: () => void) {
    const from = Float32Array.from(now);
    // The short way round: whole turns do not count
    const near = (to: number, v: number) => to + Math.round((v - to) / (2 * Math.PI)) * 2 * Math.PI;
    const to = from.map((v, i) => near(i % 2 ? pose.b : pose.a, v));
    if (calm || from.every((v, i) => Math.abs(v - to[i]) < 1e-3)) { glide = null; then(); return; }
    glide = { from, to, at: performance.now(), then };
    go();
  }

  /** `from`: starts this many seconds into the run. */
  function run(count: number, spread: number, from = 0) {
    playing = false;
    toPose(() => {
      rec = createRecording(pose.a, pose.b, count, spread);
      now = new Float32Array(count * 2);
      time = end = from; lastTick = 0; speed = rate = 1;
      told = false; playing = true;
      rec.reach(from);
      go();
    });
  }

  function aim() {
    playing = false;
    if (rec) rec.pose(time, now);
    rec = null;
    toPose(draw);
  }

  // ── Time by hand ───────────────────────────────────────────────────────────

  function tell() { if (rec) { on.tick(time, rec.gap(time)); on.time?.(time, end, playing); } }
  function play(yes: boolean) {
    if (!rec || glide) return;
    if (yes && time >= limit()) time = 0;
    playing = yes;
    if (yes) go();
    tell();
  }
  function seek(t: number) {
    if (!rec || glide) return;
    playing = false;
    time = Math.max(0, Math.min(end, t));
    draw();
    tell();
  }

  // ── Dragging the pose ──────────────────────────────────────────────────────

  function bobs(): [number, number][] {
    const { cx, cy, L } = place, mx = cx + L * Math.sin(pose.a), my = cy + L * Math.cos(pose.a);
    return [[mx, my], [mx + L * Math.sin(pose.b), my + L * Math.cos(pose.b)]];
  }
  let held: 0 | 1 | null = null;
  const aiming = () => !rec && !glide;

  function setPose(p: Pose) { pose = p; draw(); }

  function pull(x: number, y: number) {
    const dx = (x - place.cx) / place.L, dy = (y - place.cy) / place.L;
    if (held === 0) { setPose({ a: Math.atan2(dx, dy), b: pose.b }); return; }
    // The lower bob goes to the pointer; the elbow stays on the side it was
    const bend = Math.acos(Math.min(1, Math.hypot(dx, dy) / 2)), toward = Math.atan2(dx, dy);
    const side = Math.sin(pose.a - pose.b) >= 0 ? 1 : -1;
    setPose({ a: toward + side * bend, b: toward - side * bend });
  }
  const down = (e: PointerEvent) => {
    if (!aiming() || held !== null) return;
    const r = front.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const [d0, d1] = bobs().map(([bx, by]) => Math.hypot(x - bx, y - by));
    if (Math.min(d0, d1) > 56) return;
    held = d1 <= d0 ? 1 : 0;
    front.setPointerCapture(e.pointerId);
    pull(x, y);
  };
  const move = (e: PointerEvent) => {
    if (held === null || !aiming()) return;
    const r = front.getBoundingClientRect();
    pull(e.clientX - r.left, e.clientY - r.top);
  };
  const up = () => { held = null; };
  const key = (e: KeyboardEvent) => {
    if (!aiming() || e.altKey || e.ctrlKey || e.metaKey) return;
    const turn = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!turn) return;
    e.preventDefault();
    const step = (3 * Math.PI) / 180;
    setPose({ a: pose.a + turn[0] * step, b: pose.b + turn[1] * step });
  };

  front.addEventListener("pointerdown", down);
  front.addEventListener("pointermove", move);
  front.addEventListener("pointerup", up);
  front.addEventListener("pointercancel", up);
  front.addEventListener("keydown", key);
  now = aimed();
  const watch = new ResizeObserver(resize);
  watch.observe(front);
  resize();

  return {
    run,
    aim,
    play,
    seek,
    /** How fast time passes, 1 = real time. */
    pace(times: number) { rate = times; },
    /** Asks for `on.time` now, for a control that has just appeared. */
    tell,
    destroy() {
      cancelAnimationFrame(raf);
      watch.disconnect();
      rec = null; glide = null; playing = false;
      front.removeEventListener("pointerdown", down);
      front.removeEventListener("pointermove", move);
      front.removeEventListener("pointerup", up);
      front.removeEventListener("pointercancel", up);
      front.removeEventListener("keydown", key);
    },
  };
}

export type Stage = ReturnType<typeof createStage>;
