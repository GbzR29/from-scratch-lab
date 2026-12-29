"use client";

// The deck of /explore/deck, shuffled again and again.

import { useEffect, useRef } from "react";
import { shuffled } from "@/lib/explore/deck";
import { SHUFFLE } from "../deck/cards";
import { createStage } from "../deck/stage";
import type { PreviewProps } from "../LivePicture";

const REST = 900;                               // ms the cards lie still

export default function DeckPreview({ onReady }: PreviewProps) {
  const back = useRef<HTMLCanvasElement>(null), front = useRef<HTMLCanvasElement>(null), ready = useRef(onReady);
  useEffect(() => {
    const s = createStage(back.current!, front.current!, false, true);
    s.deal(shuffled());
    const id = setInterval(() => s.deal(shuffled()), SHUFFLE + REST);
    ready.current();
    return () => { clearInterval(id); s.destroy(); };
  }, []);
  return <><canvas ref={back} /><canvas ref={front} /></>;
}
