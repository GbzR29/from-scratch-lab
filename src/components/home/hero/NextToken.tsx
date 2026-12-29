"use client";

// ── Hero figure: a language model picks the next word ───────────────────────
// The real scores of the small Sherlock (EN) or Machado (PT) model after a
// short context (./nextTokenData.ts). Temperature T divides every score before the
// softmax: low T gives almost everything to the first word, high T spreads it
// over the 1,016 others. Every DRAW_S the figure draws one word with those
// probabilities and puts it after the context.

import { useRef, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { HeroFrame, useHeroClock, MONO, SERIF, type HeroProps } from "./frame";
import { NEXT_TOKEN, nextTokenProbs } from "./nextTokenData";

const DRAW_S = 1.3;
const ROW = 24, Y0 = 80, LABEL_X = 124, BAR_X = 132, BAR_W = 230;

/** Index drawn from the probabilities (the last one stands for all the others). */
function draw(p: number[]) {
  let u = Math.random();
  for (let i = 0; i < p.length; i++) if ((u -= p[i]) < 0) return i;
  return p.length - 1;
}

export default function NextToken({ ui, num, onNext, figNo }: HeroProps) {
  const { language } = useLanguage();
  const lang = language === "pt" ? "pt" : "en";
  const { context, top } = NEXT_TOKEN[lang];
  const [T, setT] = useState(1);
  const [picked, setPicked] = useState(0);
  const since = useRef(0);
  const figRef = useRef<HTMLElement>(null);
  const p = nextTokenProbs(lang, T);
  useHeroClock(figRef, dt => {
    since.current += dt;
    if (since.current < DRAW_S) return;
    since.current = 0;
    setPicked(draw(p));
  });

  const others = ui.homeFigTokenOthers ?? "the other 1,016";
  const word = picked < top.length ? top[picked][0] : "…";

  return (
    <HeroFrame figRef={figRef} ui={ui} onNext={onNext} figNo={figNo}
      caption={ui.homeFigTokenCaption ?? "a language model picks the next word"}
      aria={ui.homeFigTokenAria ?? "Bars with the probability of each possible next word, which spread out as the temperature rises"}
      slider={{ label: ui.homeFigTokenSlider ?? "temperature T", value: num(T, 1), min: 0.2, max: 2, step: 0.1, at: T, set: setT }}
      formula={<>p<sub>i</sub> = e<sup>z<sub>i</sub>/T</sup> / Σ e<sup>z<sub>j</sub>/T</sup></>}>
      <text x="236" y="46" textAnchor="end" fontFamily={SERIF} fontSize="21" fill="currentColor">{context}</text>
      <text x="246" y="46" fontFamily={SERIF} fontSize="21" fontWeight="600" fill="var(--hm-accent-text)">{word}</text>
      <path d="M246 53 H330" stroke="var(--hm-accent)" strokeWidth="1.5" />
      {p.map((v, i) => {
        const y = Y0 + i * ROW;
        const hit = i === picked;
        const w = Math.max(1, v * BAR_W);
        return (
          <g key={i}>
            <text x={LABEL_X} y={y + 13} textAnchor="end" fontFamily={MONO} fontSize="11"
              fill={hit ? "var(--hm-accent-text)" : "currentColor"} fontWeight={hit ? 600 : 400}>
              {i < top.length ? top[i][0] : others}
            </text>
            <rect x={BAR_X} y={y + 2} width={w} height={ROW - 8}
              fill={hit ? "var(--hm-accent)" : "color-mix(in srgb, var(--hm-draw) 30%, transparent)"}
              stroke={i === top.length ? "var(--hm-draw)" : "none"} strokeDasharray="3 2" />
            <text x={BAR_X + w + 6} y={y + 13} fontFamily={MONO} fontSize="11" fill="currentColor">
              {num(v * 100, 1)}%
            </text>
          </g>
        );
      })}
    </HeroFrame>
  );
}
