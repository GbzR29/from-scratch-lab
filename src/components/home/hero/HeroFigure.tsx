"use client";

// ── Hero figure picker ──────────────────────────────────────────────────────
// Beside the home page title: first the engraving of a mountain that turns into a
// mesh, and from it the live figures of the deck (./deck.ts). "Play" opens the
// first of them, the same mountain in triangles; "another figure" opens a random
// one (never the one shown last time), and the button in a figure's head steps
// through the rest. A browser without WebGL2 is never shown a figure that needs
// it. Under a figure, a link to the lesson that teaches it.

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { TrackGlyph } from "@/components/brand/TrackGlyph";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { hasWebGL2 } from "@/components/lesson/kit/gl/context";
import { useUrlLang } from "@/lib/i18n/useUrlLang";
import type { Strings } from "./frame";
import { DECK, deckLesson } from "./deck";

const STORE = "hm-hero-fig";

function remember(i: number) {
  try { localStorage.setItem(STORE, String(i)); } catch { /* storage may be blocked */ }
  return i;
}

/** Figure i, or the next one this browser can draw. */
function drawable(i: number) {
  while (DECK[i].webgl && !hasWebGL2()) i = (i + 1) % DECK.length;
  return i;
}

/** A random figure after the first, other than the last one shown. */
function pickAnother() {
  let previous = -1;
  try { previous = Number(localStorage.getItem(STORE) ?? -1); } catch { /* storage may be blocked */ }
  const others = DECK.map((_, i) => i).filter((i) => i > 0 && i !== previous);
  return drawable(others[Math.floor(Math.random() * others.length)]);
}

/** Locale-aware number formatting for the figures. */
function useFigureNum() {
  const { language } = useLanguage();
  return (v: number, d: number) =>
    v.toLocaleString(language === "pt" ? "pt-BR" : "en", { minimumFractionDigits: d, maximumFractionDigits: d });
}

function Engraving({ ui, open }: { ui: Strings; open: (i: number) => void }) {
  return (
    <div className="hm-print">
      <button type="button" className="hm-print-pic" onClick={() => open(0)} tabIndex={-1} aria-hidden="true">
        <Image className="ink-art" src="/home/mountain.webp" alt="" width={1536} height={1024} sizes="(max-width: 899px) 92vw, 640px" preload />
      </button>
      <div className="hm-print-foot">
        <button type="button" className="hm-play" onClick={() => open(0)}>
          <i aria-hidden="true"><svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M7 4 20 12 7 20Z" /></svg></i>
          {ui.homePrintPlay ?? "How is a 3D mountain made?"}
        </button>
        <button type="button" className="hm-print-other" onClick={() => open(pickAnother())}>{ui.homePrintOther ?? "another figure"}</button>
      </div>
    </div>
  );
}

export default function HeroFigure() {
  const { t } = useLanguage();
  const ui = t as unknown as Strings;
  const num = useFigureNum();
  const urlLang = useUrlLang();
  const [index, setIndex] = useState<number | null>(null);
  const card = useRef<HTMLDivElement>(null);
  // The button that was pressed is gone: the keyboard goes on from the figure
  const opened = index !== null;
  useEffect(() => { if (opened) card.current?.focus({ preventScroll: true }); }, [opened]);

  const show = (i: number) => setIndex(remember(i));
  if (index === null) return <Engraving ui={ui} open={show} />;

  const lesson = deckLesson(DECK[index], urlLang);
  const { Figure } = DECK[index];
  return (
    <div className="hm-hero-fig" ref={card} tabIndex={-1}>
      <Figure key={index} ui={ui} num={num} onNext={() => show(drawable((index + 1) % DECK.length))} figNo={`${index + 1}/${DECK.length}`} />
      {lesson && (
        <Link className="hm-fig-lesson" href={lesson.href}>
          <TrackGlyph id={lesson.trackId} size={30} />
          <span>
            <small>{ui.homeFigLesson ?? "Taught in"} {ui[`trackName_${lesson.trackId}`] ?? lesson.trackTitle}</small>
            <span>{lesson.title}</span>
          </span>
          <i aria-hidden="true">→</i>
        </Link>
      )}
    </div>
  );
}
