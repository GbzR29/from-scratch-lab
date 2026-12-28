// ── Study timer ──────────────────────────────────────────────────────────────
// Pomodoro, break and stopwatch as plain data. The time comes from when the clock
// was started, never from counting ticks, so it stays right in a background tab,
// after a reload and with the computer asleep.

export type TimerMode = "focus" | "break" | "watch";
export const TIMER_MODES: TimerMode[] = ["focus", "break", "watch"];

export interface Clock {
  /** ms accumulated before the current run. */
  base: number;
  /** When the current run began (epoch ms); null = stopped. */
  start: number | null;
}

export interface Timer {
  mode: TimerMode;
  clocks: Record<TimerMode, Clock>;
  minutes: { focus: number; break: number };
  sound: boolean;
  /** Pomodoros finished on `day` (local YYYY-MM-DD). */
  day: string;
  rounds: number;
}

const stopped: Clock = { base: 0, start: null };

export const NEW_TIMER: Timer = {
  mode: "focus",
  clocks: { focus: stopped, break: stopped, watch: stopped },
  minutes: { focus: 25, break: 5 },
  sound: true,
  day: "",
  rounds: 0,
};

/** Local date as YYYY-MM-DD. */
export const dayOf = (now: number) => new Date(now).toLocaleDateString("sv");

/** Length of the current countdown in ms; null for the stopwatch. */
export const lengthOf = (t: Timer) => (t.mode === "watch" ? null : t.minutes[t.mode] * 60_000);

export const isRunning = (t: Timer) => t.clocks[t.mode].start !== null;

export function elapsed(t: Timer, now: number): number {
  const { base, start } = t.clocks[t.mode];
  const ms = base + (start === null ? 0 : Math.max(0, now - start));
  return Math.min(ms, lengthOf(t) ?? Infinity);
}

export function isOver(t: Timer, now: number): boolean {
  const length = lengthOf(t);
  return length !== null && elapsed(t, now) >= length;
}

export const roundsToday = (t: Timer, now: number) => (t.day === dayOf(now) ? t.rounds : 0);

// ── Changes ──────────────────────────────────────────────────────────────────

const withClock = (t: Timer, clock: Clock): Timer => ({ ...t, clocks: { ...t.clocks, [t.mode]: clock } });

/** Starts or resumes; a finished countdown starts over. */
export function start(t: Timer, now: number): Timer {
  if (isRunning(t)) return t;
  return withClock(t, { base: isOver(t, now) ? 0 : t.clocks[t.mode].base, start: now });
}

export function pause(t: Timer, now: number): Timer {
  return isRunning(t) ? withClock(t, { base: elapsed(t, now), start: null }) : t;
}

export const reset = (t: Timer): Timer => withClock(t, stopped);

/** Shows another clock. The one that was running stops where it is. */
export const setMode = (t: Timer, mode: TimerMode, now: number): Timer => ({ ...pause(t, now), mode });

/** Another length for the current countdown, from its beginning. */
export function setMinutes(t: Timer, minutes: number): Timer {
  return t.mode === "watch" ? t : { ...reset(t), minutes: { ...t.minutes, [t.mode]: minutes } };
}

/** Stops a countdown that ran out and counts the pomodoro, on the day it ended. Otherwise returns `t` itself. */
export function settle(t: Timer, now: number): Timer {
  if (!isRunning(t) || !isOver(t, now)) return t;
  const { base, start: began } = t.clocks[t.mode], length = lengthOf(t)!;
  const next = withClock(t, { base: length, start: null });
  if (t.mode !== "focus") return next;
  const ended = began! + length - base;
  return { ...next, day: dayOf(ended), rounds: roundsToday(t, ended) + 1 };
}

// ── Text and storage ─────────────────────────────────────────────────────────

/** What the clock shows: time left, or time passed on the stopwatch. */
export function readout(t: Timer, now: number): string {
  const length = lengthOf(t), ms = elapsed(t, now);
  const s = length === null ? Math.floor(ms / 1000) : Math.ceil((length - ms) / 1000);
  const two = (n: number) => String(n).padStart(2, "0");
  const h = Math.floor(s / 3600);
  return h > 0 ? `${h}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}` : `${two(Math.floor(s / 60))}:${two(s % 60)}`;
}

export function parseTimer(v: unknown): Timer {
  if (!v || typeof v !== "object") return NEW_TIMER;
  const o = v as Partial<Timer>;
  const num = (n: unknown, or: number) => (typeof n === "number" && Number.isFinite(n) && n >= 0 ? n : or);
  const clock = (c?: Partial<Clock>): Clock => ({ base: num(c?.base, 0), start: typeof c?.start === "number" ? c.start : null });
  return {
    mode: TIMER_MODES.includes(o.mode as TimerMode) ? o.mode! : "focus",
    clocks: { focus: clock(o.clocks?.focus), break: clock(o.clocks?.break), watch: clock(o.clocks?.watch) },
    minutes: { focus: num(o.minutes?.focus, 25) || 25, break: num(o.minutes?.break, 5) || 5 },
    sound: o.sound !== false,
    day: typeof o.day === "string" ? o.day : "",
    rounds: num(o.rounds, 0),
  };
}
