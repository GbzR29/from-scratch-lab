"use client";

// ── Hero figure picker ──────────────────────────────────────────────────────
// The live figure next to the home page title is drawn from the deck
// (./deck.ts): each visit shows a different one (never the one shown last
// time), and the "another" button in its head steps through the rest. The
// server renders the first figure; the pick happens right after hydration,
// while the card is still fading in (hm-rise), so the swap is not seen.
// A browser without WebGL2 is never shown a figure that needs it.
// Under the figure, a link to the lesson that teaches it.

import Link from "next/link";
import { useEffect, useState } from "react";
import { TrackGlyph } from "@/components/brand/TrackGlyph";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { hasWebGL2 } from "@/components/lesson/kit/gl/context";
import { useUrlLang } from "@/lib/i18n/useUrlLang";
import type { Strings } from "./frame";
import { DECK, deckLesson } from "./deck";

const STORE = "hm-hero-fig";

function remember(i: number) {
  try { localStorage.setItem(STORE, String(i)); } catch { /* storage may be blocked */ }
}

/** Figure i, or the next one this browser can draw. */
function drawable(i: number) {
  while (DECK[i].webgl && !hasWebGL2()) i = (i + 1) % DECK.length;
  return i;
}

/** A random figure other than the one shown on the previous visit. */
function pickOnVisit() {
  let previous = -1;
  try { previous = Number(localStorage.getItem(STORE) ?? -1); } catch { /* storage may be blocked */ }
  let i = Math.floor(Math.random() * (DECK.length - 1));
  if (i >= previous && previous >= 0) i++;
  i = drawable(i);
  remember(i);
  return i;
}

/** The hero's figure index and the "another" step. */
function useHeroDeck() {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setIndex(pickOnVisit()));
    return () => cancelAnimationFrame(id);
  }, []);
  const next = () => setIndex(i => { const n = drawable((i + 1) % DECK.length); remember(n); return n; });
  return { index, next };
}

/** Locale-aware number formatting for the figures. */
function useFigureNum() {
  const { language } = useLanguage();
  return (v: number, d: number) =>
    v.toLocaleString(language === "pt" ? "pt-BR" : "en", { minimumFractionDigits: d, maximumFractionDigits: d });
}

export default function HeroFigure() {
  const { t } = useLanguage();
  const ui = t as unknown as Strings;
  const num = useFigureNum();
  const { index, next } = useHeroDeck();
  const lesson = deckLesson(DECK[index], useUrlLang());
  const { Figure } = DECK[index];
  return (
    <div className="hm-hero-fig">
      <Figure key={index} ui={ui} num={num} onNext={next} figNo={`${index + 1}/${DECK.length}`} />
      {lesson && (
        <Link className="hm-fig-lesson" href={lesson.href}>
          <TrackGlyph id={lesson.trackId} size={30} />
          <span>
            <small>{ui.homeFigLesson ?? "taught in"} · {ui[`trackName_${lesson.trackId}`] ?? lesson.trackTitle}</small>
            <span>{lesson.title}</span>
          </span>
          <i aria-hidden="true">→</i>
        </Link>
      )}
    </div>
  );
}
