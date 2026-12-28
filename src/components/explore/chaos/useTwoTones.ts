"use client";

// ── Two tones, one per pendulum ──────────────────────────────────────────────
// The higher a tip, the higher its note. While the two pendulums coincide the tones
// are one; as they part the ear hears it first as a slow beat, then as two voices.
// Off until the visitor asks for it.

import { useCallback, useEffect, useRef, useState } from "react";
import { startAudio } from "@/components/lesson/kit/audio/context";
import { playTone, type ToneVoice } from "@/components/lesson/kit/audio/synth";

const LEVEL = 0.09;
const pitch = (height: number) => 196 * 2 ** (height * 0.45);

export function useTwoTones() {
  const [on, setOn] = useState(false);
  const voices = useRef<ToneVoice[]>([]);
  const heard = useRef(false);

  const stop = useCallback(() => {
    voices.current.forEach((v) => v.stop(0.2));
    voices.current = [];
    heard.current = false;
  }, []);
  useEffect(() => stop, [stop]);

  const toggle = () => {
    if (on) stop();
    else {
      startAudio();
      voices.current = [0, 1].map(() => playTone(196, { wave: "triangle", level: 0 }));
    }
    setOn(!on);
  };

  const follow = useCallback((first: number, last: number) => {
    const [a, b] = voices.current;
    if (!a) return;
    a.setFreq(pitch(first));
    b.setFreq(pitch(last));
    if (!heard.current) { heard.current = true; a.setLevel(LEVEL); b.setLevel(LEVEL); }
  }, []);

  const hush = useCallback(() => {
    voices.current.forEach((v) => v.setLevel(0));
    heard.current = false;
  }, []);

  // The drawing waits while the tab is hidden, so the sound does too
  useEffect(() => {
    const hide = () => { if (document.hidden) hush(); };
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, [hush]);

  return { on, toggle, follow, hush };
}
