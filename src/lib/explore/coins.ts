// ── Coins, and what gives a person away ──────────────────────────────────────

import { play, runAtEnd, type Press } from "./guesser";

/** Presses in a round, and coins the visitor is compared with. */
export const ROUND = 100, COINS = 1000;

/** `habit`: how far its most marked habit is from half (habitOf). */
export interface Coin { score: number; streak: number; habit: number }

/** The longest run of equal presses. */
export const longestStreak = (s: readonly Press[]) => s.reduce<number>((best, _, i) => Math.max(best, runAtEnd(s.slice(0, i + 1))), 0);

/** A fair coin tossed ROUND times against a new machine. */
export function tossCoin(): Coin {
  const tosses = Array.from(crypto.getRandomValues(new Uint8Array(ROUND)), (b) => (b & 1) as Press);
  return { score: play(tosses).filter(Boolean).length, streak: longestStreak(tosses), habit: habitOf(tosses).far };
}

/** A habit and its count: `a` times out of `b` (for the streak: its length, and how many coins had none longer). */
export type Tell = { kind: "Run" | "Stay" | "Switch" | "Repeat" | "Left" | "Right" | "Streak"; a: number; b: number };

/**
 * The most marked of three habits: switching after a run, switching at all, and
 * preferring a side. `far` is its distance from half in standard deviations of a coin,
 * √b/2. The largest of three is large by chance now and then, so it is only judged
 * against the same number of the thousand coins.
 */
export function habitOf(s: readonly Press[]): Tell & { far: number } {
  let afterRun = 0, switchedAfterRun = 0, switched = 0;
  for (let i = 1; i < s.length; i++) {
    const change = s[i] !== s[i - 1];
    if (change) switched++;
    if (i > 1 && s[i - 1] === s[i - 2]) { afterRun++; if (change) switchedAfterRun++; }
  }
  const pairs: [Tell["kind"], Tell["kind"], number, number][] = [
    ["Run", "Stay", switchedAfterRun, afterRun],
    ["Switch", "Repeat", switched, s.length - 1],
    ["Right", "Left", s.filter(Boolean).length, s.length],
  ];
  return pairs
    .map(([more, less, a, b]) => ({ kind: a * 2 > b ? more : less, a: Math.max(a, b - a), b, far: b ? Math.abs(a - b / 2) / (Math.sqrt(b) / 2) : 0 }))
    .reduce((x, y) => (y.far > x.far ? y : x));
}

/** What to tell the visitor: the habit if it is two deviations out, or else a short longest streak, or null if nothing stands out. */
export function tellOf(s: readonly Press[], coins: readonly Coin[]): Tell | null {
  const { kind, a, b, far } = habitOf(s);
  if (far >= 2) return { kind, a, b };
  const streak = longestStreak(s), asShort = coins.filter((c) => c.streak <= streak).length;
  return asShort < COINS / 10 ? { kind: "Streak", a: streak, b: asShort } : null;
}
