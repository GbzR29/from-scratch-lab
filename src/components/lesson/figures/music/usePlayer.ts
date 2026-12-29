"use client";

// ── Playing written notes ─────────────────────────────────────────────────────
// What every "press to hear" widget of the harmony lessons does: wake the audio,
// wait for the instrument's recordings, then run a sequence of notes or chords.
// `steps[i]` holds the keys (MIDI) that start together at step i.

import { useCallback } from "react";
import { startAudio } from "@/components/lesson/kit/audio/context";
import { notesReady, playNote } from "@/components/lesson/kit/audio/instrument";
import { useNotes } from "@/components/lesson/kit/audio/useInstrument";
import { useSequence } from "@/components/lesson/kit/audio/useSequence";

export function usePlayer(on: boolean) {
  const { inst, load, ensure } = useNotes();
  const { step, playing, play: run, stop } = useSequence(on);

  const play = useCallback((steps: number[][], { gap = 0.36, hold = 0.5, velocity = 0.75 } = {}) => {
    startAudio();
    const go = () => run(steps.length, i => steps[i].map(m => playNote(m, { velocity })), { gap, hold });
    if (notesReady()) go(); else ensure().then(go, () => {});
  }, [ensure, run]);

  return { inst, load, step, playing, play, stop };
}

export const rnd = (n: number) => Math.floor(Math.random() * n);
export const shuffle = <X,>(xs: readonly X[]) => xs.map(x => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map(q => q[1]);
