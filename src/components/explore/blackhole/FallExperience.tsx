"use client";

// ── One minute to the centre of a black hole, full screen (/explore/black-hole) ─
// The visitor falls in for a minute, in real time, free to look around; the horizon
// goes by unmarked. Then the same minute as a friend far away sees it, where the
// crossing never comes.
//   aim → fall (60 s) → centre → friend → end     free: any moment of the fall, by hand
// The picture is View.tsx, the numbers src/lib/explore/fall.ts; this file has the
// phases and the words.

import "@/styles/explore.css";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import type { Look } from "@/components/lesson/kit/gl/GLView";
import { useResolution } from "@/components/lesson/kit/gl/useResolution";
import { useUrlLang } from "@/lib/i18n/useUrlLang";
import { EXPERIENCES } from "@/lib/explore/experiences";
import { clockText, CROSSING, FALL, INSIDE, radiusAt, redshiftAt, seenAt, spanText, speedAt, watchAt } from "@/lib/explore/fall";
import { FALL_TEXT, type Guess } from "@/lib/explore/fallText";
import { chapterHref, type UrlLang } from "@/lib/tracks/urls";
import { ExploreBar } from "../ExploreBar";
import { DOWN, View } from "./View";
import { Watch } from "./Watch";

type Phase = "aim" | "fall" | "centre" | "friend" | "end" | "free";

const GUESSES: Guess[] = ["now", "later", "never"];
/** What is said during the fall, from which second on. */
const NOTES = [[0, "look"], [9, "speed"], [19, "near"], [CROSSING + 4, "crossed"], [43, "back"], [52, "ahead"]] as const;
/** The picture stops here: any closer and the last hundredth of a second fills with noise. */
const LAST = FALL - 0.02;
/** The friend's part: this much faster, and for this long on their clock, s. */
const FASTER = 45, WATCHED = 600;
/** For who has not looked around by then: a slow turn to the side, where the sky still is, s and rad. */
const TURN_FROM = 42, TURN_FOR = 9, ASIDE = 1.75;
const TURN = 0.06;                                             // rad per press of an arrow key

const fill = (s: string, values: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k) => String(values[k] ?? m));

export default function FallExperience() {
  const { language } = useLanguage();
  const lang: UrlLang = language === "pt" ? "pt" : "en";
  const text = FALL_TEXT[lang];
  const { track, chapter, section } = EXPERIENCES["black-hole"].lesson;
  const lessonHref = `${chapterHref(track, chapter, useUrlLang())}#${section}`;

  const [phase, setPhase] = useState<Phase>("aim");
  const [guess, setGuess] = useState<Guess | null>(null);
  const [t, setT] = useState(0);                               // the faller's watch, s
  const [seen, setSeen] = useState(0);                         // the friend's clock, s
  const [look, setLook] = useState<Look>(DOWN);
  const looked = useRef(false);                                // the visitor has turned the view
  const [ready, setReady] = useState(false);
  const [resolution, measure] = useResolution();
  const root = useRef<HTMLDivElement>(null), words = useRef<HTMLDivElement>(null);

  // ── Clocks ─────────────────────────────────────────────────────────────────
  const running = phase === "fall" || phase === "friend";
  useEffect(() => {
    if (!running || !ready) return;
    let raf = 0, last = performance.now(), sum = 0;
    const loop = (now: number) => {
      // A hidden tab simply waits; and the first frame can carry a time from before the effect (Firefox)
      const dt = Math.max(0, Math.min(0.25, (now - last) / 1000));
      last = now;
      sum += dt;
      if (phase === "fall") {
        measure();
        setT(Math.min(LAST, sum));
        if (!looked.current && sum > TURN_FROM) {
          const u = Math.min(1, (sum - TURN_FROM) / TURN_FOR);
          setLook({ ...DOWN, yaw: DOWN.yaw + ASIDE * u * u * (3 - 2 * u) });
        }
        if (sum >= FALL) { setPhase("centre"); return; }
      } else {
        setSeen(Math.min(WATCHED, sum * FASTER));
        if (sum * FASTER >= WATCHED) { setPhase("end"); return; }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running, ready, phase, measure]);

  // ── Looking around with the keys ───────────────────────────────────────────
  const inside = phase === "fall" || phase === "free" || phase === "aim";
  useEffect(() => {
    if (!inside) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.target instanceof HTMLInputElement) return;
      const turn = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
      if (!turn) return;
      e.preventDefault();
      looked.current = true;
      setLook((l) => ({ ...l, yaw: l.yaw + turn[0] * TURN, pitch: Math.max(-1.5, Math.min(1.5, l.pitch + turn[1] * TURN)) }));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inside]);

  const lookTo = (l: Look) => { looked.current = true; setLook(l); };

  // New words get the focus, so a keyboard or a screen reader goes on from them
  useEffect(() => { if (phase === "centre" || phase === "end" || phase === "free") words.current?.focus({ preventScroll: true }); }, [phase]);

  // ── Words ──────────────────────────────────────────────────────────────────
  const r = radiusAt(t), arrives = seenAt(t);
  const note = NOTES.findLast(([from]) => t >= from)![1];
  const left = clockText(INSIDE, lang, 0);
  const shown = watchAt(seen);
  const friendView = phase === "friend" || phase === "end";

  const said = () => {
    switch (phase) {
      case "aim": return (
        <>
          <h1>{text.aimTitle}</h1>
          <p>{text.aimBody}</p>
          <p className="xp-ask">{text.aimQuestion}</p>
          <div className="xp-btns">
            {GUESSES.map((g) => <button key={g} type="button" onClick={() => { setGuess(g); setPhase("fall"); }}>{text.guess[g]}</button>)}
          </div>
        </>
      );
      case "fall": return (
        <>
          <p className="xp-aside xp-steady" aria-live="polite">{fill(text[note], { v: Math.round(100 * speedAt(radiusAt(NOTES[1][0]))) })}</p>
          {note === "look" && <p className="xp-keys">{text.keys}</p>}
        </>
      );
      case "centre": return (
        <>
          <h2>{text.centreTitle}</h2>
          <p>{fill(text.centreBody, { s: left })}</p>
          <div className="xp-btns"><button type="button" className="main" onClick={() => { setSeen(0); setPhase("friend"); }}>{text.go2}</button></div>
        </>
      );
      case "friend": return <p>{fill(text.watching, { n: FASTER })}</p>;
      case "end": return (
        <>
          <h2>{text.endTitle}</h2>
          <p>{guess && (guess === "never" ? text.guessedRight : fill(text.guessedWrong, { guess: text.guess[guess] }))} {fill(text.endBody, { c: clockText(CROSSING, lang) })}</p>
          <p>{fill(text.endBoth, { s: left })}</p>
          <div className="xp-btns">
            <Link className="main" href={lessonHref}>{text.lesson}</Link>
            <button type="button" onClick={() => { setT(CROSSING); setLook(DOWN); setPhase("free"); }}>{text.again}</button>
          </div>
        </>
      );
      case "free": return (
        <>
          <h2>{text.freeTitle}</h2>
          <p>{text.freeBody}</p>
          <input className="xp-range" type="range" min={0} max={LAST} step={0.02} value={t} aria-label={text.yours}
            aria-valuetext={`${clockText(t, lang)} s`} onChange={(e) => setT(Number(e.target.value))} />
          <div className="xp-btns"><Link href={lessonHref}>{text.lesson}</Link></div>
        </>
      );
    }
  };

  return (
    <div className="xp xp-night" ref={root} data-phase={phase}>
      <div className="xp-sky" role="img" aria-label={friendView ? text.farStage : text.stage}>
        <View r={friendView ? null : r} clock={friendView ? seen : t} look={look} onLook={friendView ? undefined : lookTo}
          resolution={resolution} onReady={() => setReady(true)} />
      </div>
      <ExploreBar root={root} />
      <main className="xp-side">
        {(phase === "fall" || phase === "free") && (
          <div className="xp-clock">
            <b>{clockText(t, lang)}<small> s</small></b>
            <span>{text.yours}</span>
            <span>{arrives === Infinity ? text.unseen : text.seen} <i>{arrives === Infinity ? text.neverWord : spanText(arrives)}</i></span>
          </div>
        )}
        {friendView && (
          <div className="xp-clock xp-tele">
            <Watch t={shown} shift={redshiftAt(radiusAt(shown)) / redshiftAt(radiusAt(0))} label={fill(text.watchStage, { t: clockText(shown, lang, 2) })} />
            <div>
              <b>{clockText(shown, lang, 2)}<small> s</small></b>
              <span>{text.yours}</span>
              <span>{text.friend} <i>{spanText(seen)}</i></span>
            </div>
          </div>
        )}
        <div className="xp-words" ref={words} tabIndex={-1} key={phase}>{said()}</div>
      </main>
    </div>
  );
}
