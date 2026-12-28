"use client";

// ── Timer: pomodoro, break and stopwatch (rules in lib/study/timer.ts) ───────

import { useStudyText } from "@/lib/i18n/study/studyTranslations";
import { startAudio } from "@/components/lesson/kit/audio/context";
import {
  elapsed, isOver, pause, readout, reset, roundsToday, setMinutes, setMode, start, TIMER_MODES, type Timer,
} from "@/lib/study/timer";
import { readTimer, saveTimer, useTimer } from "./useStudy";

const LENGTHS = { focus: [15, 25, 50], break: [5, 10, 15] };

export function TimeTab() {
  const text = useStudyText();
  const { timer, now, running } = useTimer();
  const change = (f: (t: Timer) => Timer) => saveTimer(f(readTimer()));
  const run = (f: (t: Timer) => Timer) => {
    if (timer.sound) startAudio();                  // browsers only allow sound after a click
    change((t) => start(f(t), Date.now()));
  };

  const over = !running && isOver(timer, now);
  const begun = elapsed(timer, now) > 0;
  const other = timer.mode === "focus" ? "break" : "focus";
  const rounds = roundsToday(timer, now);

  return (
    <div className="st-time">
      <div className="st-seg" role="group">
        {TIMER_MODES.map((m) => (
          <button key={m} type="button" aria-pressed={timer.mode === m} onClick={() => change((t) => setMode(t, m, Date.now()))}>{text[m]}</button>
        ))}
      </div>

      <div className="st-digits" role="timer" aria-live="off">{readout(timer, now)}</div>

      {over && <p className="st-over">{timer.mode === "focus" ? text.focusOver : text.breakOver}</p>}

      <div className="st-timebtns">
        {over ? (
          <button type="button" className="st-main" onClick={() => run((t) => reset(setMode(t, other, Date.now())))}>
            {other === "break" ? text.startBreak : text.startFocus}
          </button>
        ) : (
          <button type="button" className="st-main" onClick={() => (running ? change((t) => pause(t, Date.now())) : run((t) => t))}>
            {running ? text.pause : begun ? text.resume : text.start}
          </button>
        )}
        <button type="button" className="st-btn" disabled={!begun} onClick={() => change(reset)}>{text.reset}</button>
      </div>

      {timer.mode !== "watch" && !running && (
        <div className="st-lengths" role="group" aria-label={text.length}>
          {LENGTHS[timer.mode].map((n) => (
            <button key={n} type="button" className="st-btn" aria-pressed={timer.minutes[timer.mode as "focus" | "break"] === n} onClick={() => change((t) => setMinutes(t, n))}>
              {text.minutes.replace("{n}", String(n))}
            </button>
          ))}
        </div>
      )}

      <label className="st-check">
        <input type="checkbox" checked={timer.sound} onChange={(e) => { const sound = e.target.checked; change((t) => ({ ...t, sound })); }} />
        {text.sound}
      </label>
      {rounds > 0 && <p>{text.today.replace("{n}", String(rounds))}</p>}
      <p className="st-dim">{text.timeHint}</p>
    </div>
  );
}
