"use client";

// /explore/random played by somebody who changes sides too often, against the real machine.

import { useEffect, useRef } from "react";
import { createGuesser, type Press } from "@/lib/explore/guesser";
import { createStage } from "../random/stage";
import type { PreviewProps } from "../LivePicture";

const EVERY = 170, PRESSES = 70;                // ms between presses, and how many before starting over

export default function RandomPreview({ onReady }: PreviewProps) {
  const back = useRef<HTMLCanvasElement>(null), front = useRef<HTMLCanvasElement>(null), ready = useRef(onReady);
  useEffect(() => {
    const s = createStage(back.current!, front.current!, false, true);
    let machine = createGuesser(), side: Press = 1, n = 0;
    const press = () => {
      if (n++ === PRESSES) { n = 0; machine = createGuesser(); s.clear(true); return; }
      if (Math.random() < 0.68) side = side ? 0 : 1;
      const hit = machine.guess() === side;
      machine.learn(side);
      s.press(side, hit);
    };
    s.clear(true);
    for (let i = 0; i < 16; i++) press();
    const id = setInterval(press, EVERY);
    ready.current();
    return () => { clearInterval(id); s.destroy(); };
  }, []);
  return <><canvas ref={back} /><canvas ref={front} /></>;
}
