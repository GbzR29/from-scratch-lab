// ── Chaos stage ──────────────────────────────────────────────────────────────
// Runs and draws the pendulums on two stacked canvases: one keeps the light trails
// like a long exposure, the other holds the arms of this instant. Colours add up,
// as light does: while the pendulums coincide their sum is white, and each one's
// own colour shows when they part. No React in here; the component gives the
// phases and gets the numbers back through `on`.

import { advance, gap, release, STEP, tipX, tipY, type Swarm } from "@/lib/explore/doublePendulum";

/** Tips this far apart count as parted, m. */
export const PARTED = 0.2;
const SLOW_FROM = 0.05;                        // m; the split starts to show: slow motion
const SLOW_FOR = 2.2, SLOW_SPEED = 0.3;        // s, ×
const STOP_AFTER = 90;                         // s after parting, so a forgotten tab rests

export interface Pose { a: number; b: number }

export interface StageEvents {
  tick: (time: number, gap: number) => void;
  parted: (time: number) => void;
  pose: (p: Pose) => void;
  /** Every frame while it runs: height of the first and last tips, −2 (top) … 2. */
  tips: (first: number, last: number) => void;
}

// ── Colours ──────────────────────────────────────────────────────────────────

const ENDS = [[241, 179, 156], [196, 120, 214], [104, 172, 255]];

function colorAt(f: number, alpha: number) {
  const i = f < 0.5 ? 0 : 1, u = f * 2 - i;
  const [r, g, b] = ENDS[i].map((v, k) => Math.round(v + (ENDS[i + 1][k] - v) * u));
  return `rgba(${r},${g},${b},${alpha})`;
}

export function createStage(trails: HTMLCanvasElement, arms: HTMLCanvasElement, on: StageEvents, calmMotion: boolean) {
  const tc = trails.getContext("2d")!, ac = arms.getContext("2d")!;
  let w = 0, h = 0, cx = 0, cy = 0, L = 100;
  let pose: Pose = { a: (120 * Math.PI) / 180, b: (120 * Math.PI) / 180 };
  let swarm: Swarm | null = null;              // null = aiming
  let time = 0, raf = 0, last = 0, owed = 0, fade = 0, slow = 0;
  let slowed = false, partedAt: number | null = null, lastTick = 0;
  let colors: string[] = [], glow: string[] = [];

  // ── Size ───────────────────────────────────────────────────────────────────

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    w = arms.clientWidth; h = arms.clientHeight;
    for (const [c, ctx] of [[trails, tc], [arms, ac]] as const) {
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineJoin = "round";                  // flat ends: round ones would add up as beads where strokes meet
    }
    // The words sit on the left of a wide window and at the bottom of a tall one
    const wide = w >= 860 || w > h * 1.3;
    cx = wide ? w * 0.66 : w * 0.5;
    cy = wide ? h * 0.52 : h * 0.29;
    L = Math.min(wide ? w * 0.31 : w * 0.45, wide ? h * 0.43 : h * 0.21) / 2;
    draw();
  }

  // ── Drawing ────────────────────────────────────────────────────────────────

  function drawArms(ctx: CanvasRenderingContext2D, s: Swarm) {
    const n = s.length / 4, crowd = n > 2;
    ctx.globalCompositeOperation = "lighter";
    ctx.lineWidth = crowd ? 1 : 3;
    for (let i = 0; i < n; i++) {
      const mx = cx + L * Math.sin(s[i * 4]), my = cy + L * Math.cos(s[i * 4]);
      const ex = cx + L * tipX(s, i), ey = cy + L * tipY(s, i);
      ctx.strokeStyle = ctx.fillStyle = colors[i];
      // The rods stop at the rim of the bobs, or the colours would add up inside them
      const r1 = crowd ? 2 : 7, r2 = crowd ? 3 : 10;
      const ux = (mx - cx) / L, uy = (my - cy) / L, vx = (ex - mx) / L, vy = (ey - my) / L;
      ctx.beginPath();
      ctx.moveTo(cx, cy); ctx.lineTo(mx - r1 * ux, my - r1 * uy);
      ctx.moveTo(mx + r1 * vx, my + r1 * vy); ctx.lineTo(ex - r2 * vx, ey - r2 * vy);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(mx, my, r1, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(ex, ey, r2, 0, 7); ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
  }

  function draw() {
    ac.clearRect(0, 0, w, h);
    if (swarm) drawArms(ac, swarm);
    else {
      colors = [colorAt(0, 1), colorAt(1, 1)];
      const s = release(pose.a, pose.b, 2, 1e-6);
      drawArms(ac, s);
      // Rings: these two can be dragged
      ac.strokeStyle = "rgba(231,227,239,0.45)";
      ac.lineWidth = 1.5;
      for (const [x, y] of bobs()) { ac.beginPath(); ac.arc(x, y, 20, 0, 7); ac.stroke(); }
    }
    ac.fillStyle = "#8f8ca6";
    ac.beginPath(); ac.arc(cx, cy, 4, 0, 7); ac.fill();
  }

  /** Moves `n` steps and leaves the way of every tip on the trail canvas. */
  function moveAndTrace(s: Swarm, n: number) {
    const count = s.length / 4, every = count > 2 ? 8 : 3;
    const paths: number[][] = Array.from({ length: count }, (_, i) => [cx + L * tipX(s, i), cy + L * tipY(s, i)]);
    for (let k = 1; k <= n; k++) {
      advance(s);
      time += STEP;
      if (k % every === 0 || k === n) for (let i = 0; i < count; i++) paths[i].push(cx + L * tipX(s, i), cy + L * tipY(s, i));
    }
    tc.globalCompositeOperation = "lighter";
    paths.forEach((p, i) => {
      tc.beginPath();
      tc.moveTo(p[0], p[1]);
      for (let k = 2; k < p.length; k += 2) tc.lineTo(p[k], p[k + 1]);
      if (count === 2) { tc.strokeStyle = glow[i]; tc.lineWidth = 9; tc.stroke(); }
      tc.strokeStyle = colors[i];
      tc.lineWidth = count === 2 ? 2 : 1;
      tc.stroke();
    });
  }

  /** Dims the trails five times a second: smaller steps are lost in the 8 bits of a pixel and leave a grey band. */
  function dim(dt: number, life: number) {
    fade += dt;
    if (fade < 0.2) return;
    tc.globalCompositeOperation = "destination-out";
    tc.fillStyle = `rgba(0,0,0,${1 - Math.exp(-fade / life)})`;
    tc.fillRect(0, 0, w, h);
    fade = 0;
  }

  // ── Loop ───────────────────────────────────────────────────────────────────

  function frame(now: number) {
    const s = swarm;
    if (!s) return;
    const dt = Math.min(0.05, (now - last) / 1000);        // a hidden tab simply waits
    last = now;
    slow = Math.max(0, slow - dt);
    const sim = dt * (slow > 0 ? SLOW_SPEED : 1);
    owed += sim;
    const n = Math.floor(owed / STEP);
    owed -= n * STEP;
    dim(sim, s.length > 8 ? 0.9 : 1.4);
    if (n) moveAndTrace(s, n);
    draw();

    const d = gap(s);
    on.tips(-tipY(s, 0), -tipY(s, s.length / 4 - 1));
    if (!slowed && d > SLOW_FROM) { slowed = true; if (!calmMotion) slow = SLOW_FOR; }
    if (now - lastTick > 90) { lastTick = now; on.tick(time, d); }
    if (partedAt === null && d > PARTED) { partedAt = time; on.tick(time, d); on.parted(time); }
    if (partedAt !== null && time > partedAt + STOP_AFTER) return;
    raf = requestAnimationFrame(frame);
  }

  function run(count: number, spread: number) {
    cancelAnimationFrame(raf);
    swarm = release(pose.a, pose.b, count, spread);
    const alpha = count > 2 ? 0.32 : 1;
    colors = Array.from({ length: count }, (_, i) => colorAt(i / (count - 1), alpha));
    glow = colors.map((_, i) => colorAt(i / (count - 1), 0.1));
    time = owed = fade = slow = lastTick = 0;
    slowed = false;
    partedAt = null;
    tc.clearRect(0, 0, w, h);
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function aim() {
    cancelAnimationFrame(raf);
    swarm = null;
    tc.clearRect(0, 0, w, h);
    draw();
  }

  // ── Dragging the pose ──────────────────────────────────────────────────────

  function bobs(): [number, number][] {
    const mx = cx + L * Math.sin(pose.a), my = cy + L * Math.cos(pose.a);
    return [[mx, my], [mx + L * Math.sin(pose.b), my + L * Math.cos(pose.b)]];
  }
  let held: 0 | 1 | null = null;

  function setPose(p: Pose) { pose = p; draw(); on.pose(p); }

  function pull(x: number, y: number) {
    const dx = (x - cx) / L, dy = (y - cy) / L;
    if (held === 0) { setPose({ a: Math.atan2(dx, dy), b: pose.b }); return; }
    // The lower bob goes to the pointer; the elbow stays on the side it was
    const bend = Math.acos(Math.min(1, Math.hypot(dx, dy) / 2)), toward = Math.atan2(dx, dy);
    const side = Math.sin(pose.a - pose.b) >= 0 ? 1 : -1;
    setPose({ a: toward + side * bend, b: toward - side * bend });
  }
  const down = (e: PointerEvent) => {
    if (swarm || held !== null) return;
    const r = arms.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const [d0, d1] = bobs().map(([bx, by]) => Math.hypot(x - bx, y - by));
    if (Math.min(d0, d1) > 56) return;
    held = d1 <= d0 ? 1 : 0;
    arms.setPointerCapture(e.pointerId);
    pull(x, y);
  };
  const move = (e: PointerEvent) => {
    if (held === null) return;
    const r = arms.getBoundingClientRect();
    pull(e.clientX - r.left, e.clientY - r.top);
  };
  const up = () => { held = null; };
  const key = (e: KeyboardEvent) => {
    if (swarm || e.altKey || e.ctrlKey || e.metaKey) return;
    const turn = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!turn) return;
    e.preventDefault();
    const step = (3 * Math.PI) / 180;
    setPose({ a: pose.a + turn[0] * step, b: pose.b + turn[1] * step });
  };

  arms.addEventListener("pointerdown", down);
  arms.addEventListener("pointermove", move);
  arms.addEventListener("pointerup", up);
  arms.addEventListener("pointercancel", up);
  arms.addEventListener("keydown", key);
  const watch = new ResizeObserver(resize);
  watch.observe(arms);
  resize();

  return {
    run,
    aim,
    setPose,
    destroy() {
      cancelAnimationFrame(raf);
      watch.disconnect();
      swarm = null;
      arms.removeEventListener("pointerdown", down);
      arms.removeEventListener("pointermove", move);
      arms.removeEventListener("pointerup", up);
      arms.removeEventListener("pointercancel", up);
      arms.removeEventListener("keydown", key);
    },
  };
}

export type Stage = ReturnType<typeof createStage>;
