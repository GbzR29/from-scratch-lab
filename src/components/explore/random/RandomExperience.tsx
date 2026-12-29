"use client";

// ── Can you be random?, full screen (/explore/random) ────────────────────────
// The visitor presses left or right 100 times "at random" while a small machine
// (src/lib/explore/guesser.ts) guesses each press; then the same machine faces a
// thousand coins, and the visitor sees where they fall among them.
//   aim → run → full (the path lights up) → told → crowd → end
//   free → again → freeTold: another hundred against the machine that knows them
// The drawing is stage.ts; this file has the phases, the words and the numbers.

import "@/styles/explore.css";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useUrlLang } from "@/lib/i18n/useUrlLang";
import { COINS, habitOf, ROUND, tellOf, tossCoin, type Coin, type Tell } from "@/lib/explore/coins";
import { EXPERIENCES } from "@/lib/explore/experiences";
import { createGuesser, type Guesser, type Press } from "@/lib/explore/guesser";
import { RANDOM_TEXT, type Guess } from "@/lib/explore/randomText";
import { chapterHref, type UrlLang } from "@/lib/tracks/urls";
import { ExploreBar } from "../ExploreBar";
import { createStage, type Stage } from "./stage";

type Phase = "aim" | "run" | "full" | "told" | "crowd" | "end" | "free" | "again" | "freeTold";

const GUESSES: Guess[] = ["half", "some", "most"];
const right = (g: Guess, n: number) => (g === "half" ? n < 55 : g === "some" ? n >= 55 && n < 70 : n >= 70);
/** Scores a fair coin gives the machine about 9 times in 10. */
const COIN_LOW = 42, COIN_HIGH = 58;
/** Up to this many of the thousand coins, the visitor stands out from them. */
const RARE = 50;

const fill = (s: string, values: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k) => String(values[k] ?? m));

export default function RandomExperience() {
  const { language } = useLanguage();
  const lang: UrlLang = language === "pt" ? "pt" : "en";
  const text = RANDOM_TEXT[lang];
  const { track, chapter, section } = EXPERIENCES.random.lesson;
  const lessonHref = `${chapterHref(track, chapter, useUrlLang())}#${section}`;

  const [phase, setPhase] = useState<Phase>("aim");
  const [guess, setGuess] = useState<Guess | null>(null);
  const [count, setCount] = useState(0);
  const [hits, setHits] = useState(0);
  const [lastHit, setLastHit] = useState<boolean | null>(null);
  const [first, setFirst] = useState(0);                       // the machine's score in the first round
  const [tell, setTell] = useState<Tell | null>(null);
  // Of the coins: how many it guessed at least as often, and how many had a habit at least as marked
  const [among, setAmong] = useState({ asEasy: 0, asMarked: 0 });

  const root = useRef<HTMLDivElement>(null), back = useRef<HTMLCanvasElement>(null), canvas = useRef<HTMLCanvasElement>(null), words = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null);
  const machine = useRef<Guesser | null>(null);
  const presses = useRef<Press[]>([]), score = useRef(0);
  const coins = useRef<Coin[]>([]);

  useEffect(() => {
    const s = createStage(back.current!, canvas.current!, window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    stage.current = s;
    return () => s.destroy();
  }, []);

  // The coins are tossed a few at a time while the visitor presses
  const tossing = phase !== "aim";
  useEffect(() => {
    if (!tossing) return;
    const id = setInterval(() => {
      for (let i = 0; i < 20 && coins.current.length < COINS; i++) coins.current.push(tossCoin());
      if (coins.current.length >= COINS) clearInterval(id);
    }, 40);
    return () => clearInterval(id);
  }, [tossing]);
  const allCoins = () => { while (coins.current.length < COINS) coins.current.push(tossCoin()); return coins.current; };

  const start = (next: "run" | "again") => {
    if (next === "run" || !machine.current) machine.current = createGuesser();
    presses.current = []; score.current = 0;
    setCount(0); setHits(0); setLastHit(null);
    stage.current?.clear(next === "again");
    setPhase(next);
  };

  const press = useCallback((p: Press) => {
    const m = machine.current;
    if (!m || presses.current.length >= ROUND) return;
    const hit = m.guess() === p;                               // written down before learning what was pressed
    m.learn(p);
    presses.current.push(p);
    if (hit) score.current++;
    stage.current?.press(p, hit);
    setCount(presses.current.length); setHits(score.current); setLastHit(hit);
    if (presses.current.length < ROUND) return;
    stage.current?.reveal();
    setPhase((now) => (now === "run" ? "full" : "freeTold"));
  }, []);

  const pressing = phase === "run" || phase === "again";
  useEffect(() => {
    if (!pressing) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
      e.preventDefault();
      press(e.key === "ArrowRight" ? 1 : 0);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pressing, press]);

  // The path lights up before the words, and no button waits under a finger still tapping
  useEffect(() => {
    if (phase !== "full") return;
    const id = setTimeout(() => {
      setFirst(score.current);
      setTell(tellOf(presses.current, allCoins()));
      setPhase("told");
    }, 2300);
    return () => clearTimeout(id);
  }, [phase]);

  const pour = () => {
    const all = allCoins(), scores = all.map((k) => k.score), { far } = habitOf(presses.current);
    setAmong({ asEasy: scores.filter((s) => s >= first).length, asMarked: all.filter((k) => k.habit >= far).length });
    setPhase("crowd");
    stage.current?.pour(scores, first, { axis: text.axis, you: text.you }, () => setPhase("end"));
  };

  // New words get the focus, so a keyboard or a screen reader goes on from them
  useEffect(() => { if (phase === "told" || phase === "end" || phase === "free" || phase === "freeTold") words.current?.focus({ preventScroll: true }); }, [phase]);

  // ── Words ──────────────────────────────────────────────────────────────────

  const pads = (
    <div className="xp-pads">
      {([[0, "←", text.left], [1, "→", text.right]] as const).map(([p, arrow, name]) => (
        // The finger counts when it lands; `detail` is 0 only for a click made with the keyboard
        <button key={p} type="button" onPointerDown={(e) => { if (e.button === 0) press(p); }} onClick={(e) => { if (e.detail === 0) press(p); }}>
          <span aria-hidden="true">{arrow}</span>{name}
        </button>
      ))}
    </div>
  );

  const { asEasy, asMarked } = among;
  const ending =
    asEasy === 0 ? { title: text.endNone, body: "" }
    : asEasy === 1 ? { title: text.endOne, body: "" }
    : asEasy <= RARE ? { title: fill(text.endFew, { k: asEasy }), body: "" }
    : asMarked <= RARE ? { title: text.endHabit, body: fill(text.endHabitBody, { k: asEasy, o: asMarked }) }
    : { title: text.endMany, body: fill(text.endManyBody, { k: asEasy }) };

  const said = () => {
    switch (phase) {
      case "aim": return (
        <>
          <h1>{text.aimTitle}</h1>
          <p>{text.aimBody}</p>
          <p className="xp-ask">{text.aimQuestion}</p>
          <div className="xp-btns">
            {GUESSES.map((g) => <button key={g} type="button" onClick={() => { setGuess(g); start("run"); }}>{text.guess[g]}</button>)}
          </div>
        </>
      );
      case "run": return <><p className="xp-aside">{text.run}</p>{pads}<p className="xp-keys">{text.keys}</p></>;
      case "again": return (
        <>
          <p className="xp-aside" data-hit={!!lastHit}>{lastHit === null ? text.freeBody : lastHit ? text.freeHit : text.freeMiss}</p>
          {pads}
          <p className="xp-keys">{text.keys}</p>
        </>
      );
      case "full": return <p className="xp-aside">{text.full}</p>;
      case "crowd": return <p className="xp-aside">{text.crowd}</p>;
      case "told": return (
        <>
          <h2>{fill(text.score, { n: first })}</h2>
          <p>
            {guess && (right(guess, first) ? text.guessedRight : fill(text.guessedWrong, { guess: text.guess[guess].toLowerCase() }))}{" "}
            {first > COIN_HIGH ? text.read : first < COIN_LOW ? text.ahead : text.coinlike}
            {!tell && first <= COIN_HIGH && first >= COIN_LOW && ` ${text.hidden}`}
          </p>
          {tell && <p>{fill(text[`tell${tell.kind}`], { a: tell.a, b: tell.b })}</p>}
          <div className="xp-btns"><button type="button" className="main" onClick={pour}>{text.go2}</button></div>
        </>
      );
      case "end": return (
        <>
          <h2>{ending.title}</h2>
          <p>{ending.body} {text.endBody}</p>
          <div className="xp-btns">
            <Link className="main" href={lessonHref}>{text.lesson}</Link>
            <button type="button" onClick={() => { stage.current?.clear(true); setPhase("free"); }}>{text.again}</button>
          </div>
        </>
      );
      case "free": return (
        <>
          <h2>{text.freeTitle}</h2>
          <p>{text.freeBody}</p>
          <div className="xp-btns"><button type="button" className="main" onClick={() => start("again")}>{text.freeGo}</button></div>
        </>
      );
      case "freeTold": return (
        <>
          <h2>{fill(text.freeScore, { n: hits, m: first })}</h2>
          <div className="xp-btns xp-late">
            <button type="button" onClick={() => start("again")}>{text.freeAgain}</button>
            <Link href={lessonHref}>{text.lesson}</Link>
          </div>
        </>
      );
    }
  };

  return (
    <div className="xp" ref={root} data-phase={phase}>
      <canvas ref={back} className="xp-canvas" aria-hidden="true" />
      <canvas ref={canvas} className="xp-canvas" role="img" aria-label={phase === "crowd" || phase === "end" ? text.coinStage : text.stage} />
      <ExploreBar root={root} />
      <main className="xp-side">
        {pressing && (
          <div className="xp-clock"><b>{phase === "run" ? count : hits}<small> / {phase === "run" ? ROUND : count}</small></b></div>
        )}
        <div className={phase === "end" ? "xp-words xp-coins" : "xp-words"} ref={words} tabIndex={-1} key={phase}>{said()}</div>
      </main>
    </div>
  );
}
