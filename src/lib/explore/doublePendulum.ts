// ── Double pendulums, many at once ───────────────────────────────────────────
// Equal 1 kg bobs on 1 m massless rods, g = 9.81 m/s², the same equations as the
// figure of the Chaos lesson (figures/physics/DoublePendulumFigure). Everything
// lives in one typed array, so hundreds fit in a frame. Nothing here is random.

export const G = 9.81;
/** Integration step, s (RK4). */
export const STEP = 1 / 500;

/** θ₁, θ₂ (from straight down) and ω₁, ω₂ of each pendulum, one after another. */
export type Swarm = Float64Array;

const k = new Float64Array(16), mid = new Float64Array(4);

function rates(s: Float64Array, at: number, out: number) {
  const a = s[at], b = s[at + 1], w1 = s[at + 2], w2 = s[at + 3];
  const d = a - b, sd = Math.sin(d), cd = Math.cos(d), den = 4 - 2 * cd * cd;   // 3 − cos 2d
  k[out] = w1;
  k[out + 1] = w2;
  k[out + 2] = (-3 * G * Math.sin(a) - G * Math.sin(a - 2 * b) - 2 * sd * (w2 * w2 + w1 * w1 * cd)) / den;
  k[out + 3] = (2 * sd * (2 * w1 * w1 + 2 * G * Math.cos(a) + w2 * w2 * cd)) / den;
}

/** Moves every pendulum one STEP forward. */
export function advance(s: Swarm) {
  for (let p = 0; p < s.length; p += 4) {
    rates(s, p, 0);
    for (let i = 0; i < 4; i++) mid[i] = s[p + i] + (STEP / 2) * k[i];
    rates(mid, 0, 4);
    for (let i = 0; i < 4; i++) mid[i] = s[p + i] + (STEP / 2) * k[4 + i];
    rates(mid, 0, 8);
    for (let i = 0; i < 4; i++) mid[i] = s[p + i] + STEP * k[8 + i];
    rates(mid, 0, 12);
    for (let i = 0; i < 4; i++) s[p + i] += (STEP / 6) * (k[i] + 2 * k[4 + i] + 2 * k[8 + i] + k[12 + i]);
  }
}

/** `count` pendulums at rest in the same pose, their upper arms spread evenly over `spread` radians. */
export function release(th1: number, th2: number, count: number, spread: number): Swarm {
  const s = new Float64Array(count * 4);
  for (let i = 0; i < count; i++) {
    s[i * 4] = th1 + (count > 1 ? (spread * i) / (count - 1) : 0);
    s[i * 4 + 1] = th2;
  }
  return s;
}

/** The lower bob of pendulum `i`, in metres from the pivot (y down). */
export const tipX = (s: Swarm, i: number) => Math.sin(s[i * 4]) + Math.sin(s[i * 4 + 1]);
export const tipY = (s: Swarm, i: number) => Math.cos(s[i * 4]) + Math.cos(s[i * 4 + 1]);

/** Distance between the lower bobs of the first and the last pendulum, m. */
export function gap(s: Swarm): number {
  const last = s.length / 4 - 1;
  return Math.hypot(tipX(s, 0) - tipX(s, last), tipY(s, 0) - tipY(s, last));
}

/** Energy of pendulum `i`, J. Constant, up to the integration error. */
export function energy(s: Swarm, i: number): number {
  const [a, b, w1, w2] = s.subarray(i * 4, i * 4 + 4);
  return w1 * w1 + 0.5 * w2 * w2 + w1 * w2 * Math.cos(a - b) - 2 * G * Math.cos(a) - G * Math.cos(b);
}
