// ── What the canvas stages share ─────────────────────────────────────────────
// Colours, a lit sphere, the still backdrop behind a drawing, the size of a canvas and
// its pace: a slow computer gets fewer pixels, not fewer frames.

export type RGB = readonly [number, number, number];
export const NIGHT: RGB = [13, 16, 25];                          // --xp-night in styles/explore.css
export const CORAL: RGB = [255, 135, 81], VIOLET: RGB = [186, 154, 255], MINT: RGB = [87, 228, 239], IVORY: RGB = [255, 248, 236];

export const rgba = ([r, g, b]: RGB, a = 1) => `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${a})`;
export const mix = (a: RGB, b: RGB, u: number): RGB => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
export const clamp = (u: number) => Math.max(0, Math.min(1, u));
export const ease = (u: number) => u * u * (3 - 2 * u);
/** How much of the way to a target is covered in `dt` s, the same at any frame rate. */
export const follow = (dt: number, time: number) => 1 - Math.exp(-dt / time);

/** The same "random" numbers every time, for scenery. */
export function seeded(seed: number) {
  let n = seed;
  return () => { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 2 ** 32; };
}

// ── Light ────────────────────────────────────────────────────────────────────

export function halo(c: CanvasRenderingContext2D, x: number, y: number, r: number, color: RGB, alpha: number) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(color, alpha)); g.addColorStop(0.4, rgba(color, alpha * 0.32)); g.addColorStop(1, rgba(color, 0));
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}

/** A ball lit from the upper left. */
export function ball(c: CanvasRenderingContext2D, x: number, y: number, r: number, color: RGB) {
  const g = c.createRadialGradient(x - r * 0.34, y - r * 0.44, r * 0.04, x, y, r * 1.04);
  g.addColorStop(0, rgba(mix(color, [255, 255, 255], 0.88)));
  g.addColorStop(0.26, rgba(mix(color, [255, 255, 255], 0.12)));
  g.addColorStop(0.68, rgba(color));
  g.addColorStop(1, rgba(mix(color, NIGHT, 0.6)));
  c.fillStyle = g;
  c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
}
/** The same, glowing. */
export function sphere(c: CanvasRenderingContext2D, x: number, y: number, r: number, color: RGB) {
  halo(c, x, y, r * 3, color, 0.42);
  ball(c, x, y, r, color);
}

// ── The canvas ───────────────────────────────────────────────────────────────

/** Matches the drawing buffer to the size on the page. `quality` comes from createPace. */
export function fit(canvas: HTMLCanvasElement, quality = 1) {
  const dpr = Math.max(0.75, Math.min(2, window.devicePixelRatio || 1) * quality);
  const w = canvas.clientWidth, h = canvas.clientHeight, c = canvas.getContext("2d")!;
  canvas.width = Math.max(1, Math.round(w * dpr)); canvas.height = Math.max(1, Math.round(h * dpr));
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.lineJoin = "round";
  return { c, w, h, dpr };
}

/** The still picture behind a drawing: a glow around (x, y), and stars or squared paper that fade away from it, or neither ("plain"). */
export function backdrop(canvas: HTMLCanvasElement, x: number, y: number, r: number, tint: RGB, what: "stars" | "dots" | "plain") {
  const { c, w, h } = fit(canvas);
  c.clearRect(0, 0, w, h);
  halo(c, x, y, r * 2.3, tint, 0.3);
  if (what === "plain") return;
  const near = (px: number, py: number) => clamp(1.25 - Math.hypot(px - x, py - y) / (r * 1.75));
  if (what === "dots") {
    for (let px = x % 24; px < w; px += 24) for (let py = y % 24; py < h; py += 24) {
      const a = near(px, py);
      if (a > 0) { c.fillStyle = `rgba(122,148,184,${0.42 * a})`; c.fillRect(px - 0.7, py - 0.7, 1.4, 1.4); }
    }
    return;
  }
  const rnd = seeded(79);
  for (let i = Math.round((w * h) / 2600); i > 0; i--) {
    const px = rnd() * w, py = rnd() * h, big = rnd() ** 6;
    c.fillStyle = i % 4 ? "#f8e4d8" : "#a4ccff";
    c.globalAlpha = (0.2 + 0.6 * rnd()) * (0.35 + 0.65 * near(px, py));
    c.beginPath(); c.arc(px, py, 0.4 + big * 0.9, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
}

/** Frames averaged before deciding, and the frame time (ms) that counts as slow. */
const SAMPLE = 30, SLOW = 21, LEAST = 0.4;

/** Call the result with the time of every frame, ms. `set` gets a new quality (1 … 0.4) when they are slow. */
export function createPace(set: (quality: number) => void) {
  let quality = 1, sum = 0, n = -10, before = 0, done = false;      // the first frames carry the loading
  return (ms: number) => {
    if (done || ms > 250) return;                                // came back from a hidden tab
    if (++n <= 0) return;
    sum += ms;
    if (n < SAMPLE) return;
    const mean = sum / n;
    sum = n = 0;
    // Fewer pixels did not help (a screen or a battery that keeps 30 a second): give them back
    if (before && mean > before * 0.93) { done = true; set((quality = Math.min(1, quality / 0.72))); return; }
    if (mean < SLOW || quality <= LEAST) { before = 0; return; }
    before = mean;
    set((quality = Math.max(LEAST, quality * 0.72)));
  };
}
