"use client";

// ── Along the pipeline by hand ───────────────────────────────────────────────
// Play, one stage back or forward, a line to drag and the name of each stop. The stage
// moves it every frame through `show`, without rendering React again.

import { useEffect, useImperativeHandle, useRef, useState, type Ref, type RefObject } from "react";
import { Pause, Play, SkipBack, SkipForward } from "lucide-react";
import type { GpuText } from "@/lib/explore/gpuText";
import { LAST, type Stage } from "./stage";

export interface TimelineHandle { show: (t: number, playing: boolean) => void }
const SPEEDS = [1, 0.5, 0.25];

export function Timeline({ ref, stage, at, text }: { ref: Ref<TimelineHandle>; stage: RefObject<Stage | null>; /** The stop we are at. */ at: number; text: GpuText }) {
  const line = useRef<HTMLInputElement>(null);
  const [playing, setPlaying] = useState(false), [speed, setSpeed] = useState(1);
  useImperativeHandle(ref, () => ({
    show(t, moving) {
      const el = line.current;
      if (el) { el.value = String(t); el.style.setProperty("--at", `${(100 * t) / LAST}%`); }
      setPlaying(moving);
    },
  }), []);
  useEffect(() => {
    const s = stage.current;
    s?.tell();
    return () => s?.pace(1);
  }, [stage]);
  useEffect(() => { line.current?.setAttribute("aria-valuetext", text.stages[at].name); }, [at, text]);

  const button = (label: string, icon: React.ReactNode, press: () => void, more?: { className?: string; disabled?: boolean }) =>
    <button type="button" aria-label={label} title={label} onClick={press} {...more}>{icon}</button>;
  return (
    <div className="gp-time">
      <div className="gp-keys">
        {button(text.before, <SkipBack size={17} />, () => stage.current?.go(at - 1), { disabled: at === 0 })}
        {button(playing ? text.pause : text.play, playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />, () => stage.current?.play(!playing), { className: "xp-play" })}
        {button(text.after, <SkipForward size={17} />, () => stage.current?.go(at + 1), { disabled: at === LAST })}
      </div>
      <div className="gp-line">
        <input ref={line} type="range" min={0} max={LAST} step={0.01} defaultValue={0} aria-label={text.timeline} onChange={(e) => stage.current?.seek(Number(e.target.value))} />
        <ol>{text.stages.map((s, k) => <li key={k}><button type="button" aria-current={k === at ? "step" : undefined} onClick={() => stage.current?.go(k)}>{s.name}</button></li>)}</ol>
      </div>
      <button type="button" aria-label={text.speed} title={text.speed}
        onClick={() => { const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]; setSpeed(next); stage.current?.pace(next); }}>
        {["1×", "½×", "¼×"][SPEEDS.indexOf(speed)]}
      </button>
    </div>
  );
}
