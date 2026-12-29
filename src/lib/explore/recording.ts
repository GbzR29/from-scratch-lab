// ── A run of the pendulums, kept ─────────────────────────────────────────────
// The simulation advances in fixed steps and every hundredth of a second is written
// down, so the drawing can ask for any instant: between two samples (screens do not
// refresh in step with the simulation) or back in time.

import { advance, gap, release, STEP } from "./doublePendulum";

/** Samples per second. */
export const RATE = 100;
const STEPS = Math.round(1 / (RATE * STEP));

/** Tips this far apart count as parted, m. */
export const PARTED = 0.2;
/** The split starts to show, m. */
export const SHOWS = 0.05;

export function createRecording(th1: number, th2: number, count: number, spread: number) {
  const swarm = release(th1, th2, count, spread), gaps = [gap(swarm)];
  const seconds: Float32Array[] = [];                            // θ₁, θ₂ of everybody, one block per second
  let showsAt: number | null = null, partedAt: number | null = null;

  const write = (k: number) => {
    const s = Math.floor(k / RATE), from = (k % RATE) * count * 2;
    seconds[s] ??= new Float32Array(RATE * count * 2);
    for (let i = 0; i < count; i++) { seconds[s][from + i * 2] = swarm[i * 4]; seconds[s][from + i * 2 + 1] = swarm[i * 4 + 1]; }
  };
  write(0);

  return {
    count,
    /** When the gap first passed SHOWS and PARTED, s; null while it has not, as far as it is recorded. */
    get showsAt() { return showsAt; },
    get partedAt() { return partedAt; },
    /** Records at least up to `t` seconds. */
    reach(t: number) {
      while (gaps.length - 1 < t * RATE) {
        for (let i = 0; i < STEPS; i++) advance(swarm);
        const k = gaps.length, d = gap(swarm);
        gaps.push(d);
        write(k);
        if (showsAt === null && d > SHOWS) showsAt = k / RATE;
        if (partedAt === null && d > PARTED) partedAt = k / RATE;
      }
    },
    /** The block with sample k, and where that sample starts in it. */
    block: (k: number) => seconds[Math.floor(k / RATE)],
    start: (k: number) => (k % RATE) * count * 2,
    /** θ₁, θ₂ of everybody at `t` seconds, which must be recorded. */
    pose(t: number, out: Float32Array) {
      const k = Math.min(gaps.length - 1, Math.floor(t * RATE + 1e-9)), u = t * RATE - k;
      const a = seconds[Math.floor(k / RATE)], i = this.start(k);
      if (u < 1e-6 || k === gaps.length - 1) { for (let j = 0; j < count * 2; j++) out[j] = a[i + j]; return; }
      const b = seconds[Math.floor((k + 1) / RATE)], n = this.start(k + 1);
      for (let j = 0; j < count * 2; j++) out[j] = a[i + j] + (b[n + j] - a[i + j]) * u;
    },
    /** Distance between the tips of the first and the last, m. */
    gap(t: number) {
      const k = Math.min(gaps.length - 1, Math.floor(t * RATE + 1e-9)), next = gaps[Math.min(gaps.length - 1, k + 1)];
      return gaps[k] + (next - gaps[k]) * clampUnit(t * RATE - k);
    },
  };
}
const clampUnit = (u: number) => Math.max(0, Math.min(1, u));

export type Recording = ReturnType<typeof createRecording>;
