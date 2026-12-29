"use client";

// ── A deck against the universe, full screen (/explore/deck) ─────────────────
// The visitor shuffles a deck, guesses how many more cards make its orders outnumber
// the atoms in the universe, and adds them one by one.
//   aim → shuffled → sky (the guess) → atoms (add cards) → passed
//   → googol (add more) → over → plex (write it) → end (+ 1) → free (52 to 70)
// The drawing is stage.ts and sky.ts, the numbers src/lib/explore/deck.ts; this file
// has the phases and the words.

import "@/styles/explore.css";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useUrlLang } from "@/lib/i18n/useUrlLang";
import { ATOMS, cardsToPass, DECK, factorial, GOOGOL, missing, MOST, sci, shuffled, timesText, wholeText } from "@/lib/explore/deck";
import { DECK_TEXT } from "@/lib/explore/deckText";
import { EXPERIENCES } from "@/lib/explore/experiences";
import { chapterHref, type UrlLang } from "@/lib/tracks/urls";
import { ExploreBar } from "../ExploreBar";
import { createStage, type Stage } from "./stage";

type Phase = "aim" | "shuffled" | "sky" | "atoms" | "passed" | "googol" | "over" | "plex" | "end" | "free";

const GUESSES = [7, 52, 1000];
const PAST_ATOMS = cardsToPass(ATOMS), PAST_GOOGOL = cardsToPass(GOOGOL);
const LOCALE = { en: "en-US", pt: "pt-BR" };

const fill = (s: string, values: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k) => String(values[k] ?? m));

export default function DeckExperience() {
  const { language } = useLanguage();
  const lang: UrlLang = language === "pt" ? "pt" : "en";
  const text = DECK_TEXT[lang];
  const { track, chapter, section } = EXPERIENCES.deck.lesson;
  const lessonHref = `${chapterHref(track, chapter, useUrlLang())}#${section}`;

  const [phase, setPhase] = useState<Phase>("aim");
  const [n, setN] = useState(DECK);
  const [added, setAdded] = useState(false);                   // whether the last move was a card going in
  const [guess, setGuess] = useState(0);

  const root = useRef<HTMLDivElement>(null), back = useRef<HTMLCanvasElement>(null), canvas = useRef<HTMLCanvasElement>(null), words = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null);

  useEffect(() => {
    const s = createStage(back.current!, canvas.current!, window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    stage.current = s;
    return () => s.destroy();
  }, []);
  useEffect(() => { stage.current?.name(text.before); }, [text]);

  const adding = phase === "atoms" || phase === "googol" || phase === "free";
  const most = phase === "atoms" ? PAST_ATOMS : MOST;
  const setCards = (k: number) => {
    const next = Math.max(DECK, Math.min(most, k));
    setAdded(next > n);
    setN(next);
    stage.current?.sky(next - DECK);
  };

  // The view finishes stepping back before the words change
  const reached = (phase === "atoms" && n === PAST_ATOMS) || (phase === "googol" && n === PAST_GOOGOL);
  useEffect(() => {
    if (!reached) return;
    const id = setTimeout(() => setPhase((p) => (p === "atoms" ? "passed" : "over")), 1900);
    return () => clearTimeout(id);
  }, [reached]);

  // New words get the focus, so a keyboard or a screen reader goes on from them
  useEffect(() => { if (phase !== "aim") words.current?.focus({ preventScroll: true }); }, [phase]);

  const deal = () => { stage.current?.deal(shuffled()); setPhase("shuffled"); };
  const start = (g: number) => { setGuess(g); setAdded(false); setPhase("atoms"); };

  // ── Words ──────────────────────────────────────────────────────────────────

  const orders = factorial(n), [mantissa, exponent] = sci(Number(orders), lang);
  const towards = phase === "atoms" || (phase === "free" && orders < ATOMS)
    ? { target: ATOMS, lack: text.lackAtoms, over: text.overAtoms }
    : { target: GOOGOL, lack: text.lackGoogol, over: text.overGoogol };

  const said = () => {
    switch (phase) {
      case "aim": return (
        <>
          <h1>{text.aimTitle}</h1>
          <p>{text.aimBody}</p>
          <div className="xp-btns"><button type="button" className="main" onClick={deal}>{text.shuffle}</button></div>
        </>
      );
      case "shuffled": return (
        <>
          <h2>{text.shuffledTitle}</h2>
          <p>{text.shuffledBody}</p>
          <div className="xp-btns">
            <button type="button" className="main" onClick={() => { stage.current?.sky(0); setPhase("sky"); }}>{text.go1}</button>
            <button type="button" onClick={deal}>{text.again1}</button>
          </div>
        </>
      );
      case "sky": return (
        <>
          <p className="xp-whole">{wholeText(factorial(DECK), lang)}</p>
          <p>{text.skyBody}</p>
          <p className="xp-ask">{text.skyQuestion}</p>
          <div className="xp-btns">
            {GUESSES.map((g) => <button key={g} type="button" onClick={() => start(g)}>{g.toLocaleString(LOCALE[lang])}</button>)}
          </div>
        </>
      );
      case "atoms": case "googol": case "free": return (
        <>
          <p className="xp-aside xp-steady" role="status">{fill(added ? text.addMore : text.addFirst, { n: added ? n : n + 1 })}</p>
          <div className="xp-btns">
            <button type="button" className="main" disabled={n >= most} onClick={() => setCards(n + 1)}>{text.plus}</button>
            <button type="button" disabled={n <= DECK || reached} onClick={() => setCards(n - 1)}>{text.minus}</button>
            {phase === "free" && <Link href={lessonHref}>{text.lesson}</Link>}
          </div>
        </>
      );
      case "passed": return (
        <>
          <h2>{text.passedTitle}</h2>
          <p>
            {guess === PAST_ATOMS - DECK ? text.guessedRight : fill(text.guessedWrong, { guess: guess.toLocaleString(LOCALE[lang]) })}{" "}
            {fill(text.passedBody, { x: timesText(missing(PAST_ATOMS - 1, ATOMS), lang) })}
          </p>
          <p>{text.passedNext}</p>
          <div className="xp-btns xp-late"><button type="button" className="main" onClick={() => { setAdded(false); setPhase("googol"); }}>{text.go2}</button></div>
        </>
      );
      case "over": return (
        <>
          <h2>{text.googolTitle}</h2>
          <p>{text.googolBody}</p>
          <div className="xp-btns xp-late"><button type="button" className="main" onClick={() => { stage.current?.write(); setPhase("plex"); }}>{text.go3}</button></div>
        </>
      );
      case "plex": return (
        <>
          <h2>{text.plexTitle}</h2>
          <p>{text.plexBody}</p>
          <div className="xp-btns"><button type="button" className="main" onClick={() => { stage.current?.plus(); setPhase("end"); }}>{text.go4}</button></div>
        </>
      );
      case "end": return (
        <>
          <h2>{text.endTitle}</h2>
          <p>{text.endBody}</p>
          <div className="xp-btns">
            <Link className="main" href={lessonHref}>{text.lesson}</Link>
            <button type="button" onClick={() => { setN(DECK); setAdded(false); stage.current?.sky(0); setPhase("free"); }}>{text.again}</button>
          </div>
        </>
      );
    }
  };

  const drawn = phase === "aim" || phase === "shuffled" ? text.cardStage : phase === "plex" ? text.zeroStage : phase === "end" ? text.plusStage : text.skyStage;
  return (
    <div className="xp" ref={root} data-phase={phase}>
      <canvas ref={back} className="xp-canvas" aria-hidden="true" />
      <canvas ref={canvas} className="xp-canvas" role="img" aria-label={drawn} />
      <ExploreBar root={root} />
      <main className="xp-side">
        {adding && (
          <div className="xp-clock">
            <b>{n}<small> {text.cards}</small></b>
            <span><i>{mantissa} × 10<sup>{exponent}</sup></i> {text.orders}</span>
            <span>{orders > towards.target ? towards.over : <>{towards.lack} <i>{timesText(missing(n, towards.target), lang)}</i></>}</span>
          </div>
        )}
        <div className="xp-words" ref={words} tabIndex={-1} key={phase}>{said()}</div>
      </main>
    </div>
  );
}
