"use client";

// ── Time by hand ─────────────────────────────────────────────────────────────
// Play, speed and a line to drag back to the instant the pendulums parted, which is
// marked. The stage moves it every frame through `show`, without rendering React again.

import { useEffect, useImperativeHandle, useRef, useState, type Ref, type RefObject } from "react";
import { Pause, Play } from "lucide-react";
import { secondsText, type CHAOS_TEXT } from "@/lib/explore/chaosText";
import type { UrlLang } from "@/lib/tracks/urls";
import type { Stage } from "./stage";

export interface TimeBarHandle { show: (time: number, end: number, playing: boolean) => void }

const SPEEDS = [1, 0.5, 0.25];

export function TimeBar({ ref, stage, split, text, lang }: {
  ref: Ref<TimeBarHandle>;
  stage: RefObject<Stage | null>;
  /** When they parted, s; null = not in this run. */
  split: number | null;
  text: (typeof CHAOS_TEXT)[UrlLang];
  lang: UrlLang;
}) {
  const line = useRef<HTMLInputElement>(null), mark = useRef<HTMLSpanElement>(null), clock = useRef<HTMLOutputElement>(null);
  const [playing, setPlaying] = useState(true), [speed, setSpeed] = useState(1);

  useImperativeHandle(ref, () => ({
    show(time, end, moving) {
      const el = line.current;
      if (!el) return;
      el.max = String(end);
      el.value = String(time);
      el.style.setProperty("--at", `${end ? (100 * time) / end : 0}%`);
      el.setAttribute("aria-valuetext", `${secondsText(time, lang)} ${text.seconds}`);
      clock.current!.textContent = `${secondsText(time, lang)} ${text.seconds}`;
      if (mark.current && split !== null) mark.current.style.left = `${end ? (100 * split) / end : 0}%`;
      setPlaying(moving);
    },
  }), [lang, text, split]);
  useEffect(() => {
    const s = stage.current;
    s?.tell();
    return () => s?.pace(1);
  }, [stage]);

  return (
    <div className="xp-time">
      <button type="button" className="xp-play" onClick={() => stage.current?.play(!playing)} aria-label={playing ? text.pause : text.play} title={playing ? text.pause : text.play}>
        {playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
      </button>
      <div>
        <input ref={line} type="range" min={0} max={1} step={0.01} defaultValue={0} aria-label={text.timeline}
          onChange={(e) => stage.current?.seek(Number(e.target.value))} />
        {split !== null && <span ref={mark} className="xp-mark" aria-hidden="true" />}
      </div>
      <output ref={clock} />
      <button type="button" aria-label={text.speed} title={text.speed}
        onClick={() => { const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]; setSpeed(next); stage.current?.pace(next); }}>
        {["1×", "½×", "¼×"][SPEEDS.indexOf(speed)]}
      </button>
    </div>
  );
}
