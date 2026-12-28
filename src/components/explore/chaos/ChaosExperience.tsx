"use client";

// ── Chaos, full screen (/explore/chaos) ──────────────────────────────────────
// Meant to be lived before the lesson: the visitor chooses a start, guesses, and is
// surprised; the word "chaos" and the lesson only come at the end.
//   act 1  two pendulums 10⁻⁶ rad apart    act 2  10⁻⁹ rad    act 3  240 within 10⁻⁶
//   free   after the end: any start, 2 or 240
// The drawing is stage.ts; this file has the phases, the words and the numbers.

import "@/styles/explore.css";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2, Volume2, VolumeX } from "lucide-react";
import { Mark } from "@/components/brand/Mark";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useUrlLang } from "@/lib/i18n/useUrlLang";
import { CHAOS_TEXT, gapText, secondsText, type Guess } from "@/lib/explore/chaosText";
import { chapterHref, homeHref, type UrlLang } from "@/lib/tracks/urls";
import { createStage, type Stage } from "./stage";
import { GapGraph, type Track } from "./GapGraph";
import { useTwoTones } from "./useTwoTones";

type Act = 1 | 2 | 3 | "free";
type Phase = "aim" | "run" | "parted" | "calm" | "end";

const CROWD = 240;
const GUESSES: Guess[] = ["seconds", "minutes", "forever"];
/** Still this close after CALM_AT seconds: this start is a predictable one. Past GIVE_UP it is said anyway. */
const CALM_GAP = 1e-3, CALM_AT = 20, GIVE_UP = 60;
const LESSON = { track: "Physics", chapter: "chaos", section: "determinism-is-not-predictability" };

const fill = (s: string, values: Record<string, string>) => s.replace(/\{(\w+)\}/g, (m, k) => values[k] ?? m);

export default function ChaosExperience() {
  const { language, setLanguage } = useLanguage();
  const urlLang = useUrlLang();
  const lang: UrlLang = language === "pt" ? "pt" : "en";
  const text = CHAOS_TEXT[lang];

  const [act, setAct] = useState<Act>(1);
  const [phase, setPhase] = useState<Phase>("aim");
  const phaseNow = useRef<Phase>("aim");                       // the same, for the stage's callbacks
  const goTo = useCallback((p: Phase) => { phaseNow.current = p; setPhase(p); }, []);
  const [crowd, setCrowd] = useState(false);
  const [guess, setGuess] = useState<Guess | null>(null);
  const [now, setNow] = useState({ time: 0, gap: 1e-6 });
  const [split, setSplit] = useState(0);                       // when this run parted, s
  const [first, setFirst] = useState(0);                       // when act 1 did
  const [track, setTrack] = useState<Track>([]);
  const [before, setBefore] = useState<Track | null>(null);

  const trails = useRef<HTMLCanvasElement>(null), arms = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const words = useRef<HTMLDivElement>(null);
  const tones = useTwoTones();
  const { follow, hush } = tones;

  useEffect(() => {
    const calmMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const s = createStage(trails.current!, arms.current!, {
      tick(time, gap) {
        setNow({ time, gap });
        // After parting the distance only wanders, so the graph ends there
        if (phaseNow.current !== "run") return;
        setTrack((tr) => [...tr, [time, gap]]);
        if ((time > CALM_AT && gap < CALM_GAP) || time > GIVE_UP) goTo("calm");
      },
      parted(time) {
        setSplit(time);
        goTo("parted");
      },
      pose() {},
      tips: follow,
    }, calmMotion);
    stage.current = s;
    return () => s.destroy();
  }, [follow, goTo]);

  // The crowd is left alone for a while before the last words
  useEffect(() => {
    if (act !== 3 || phase !== "parted") return;
    const id = setTimeout(() => goTo("end"), 7000);
    return () => clearTimeout(id);
  }, [act, phase, goTo]);

  // New words get the focus, so a keyboard or a screen reader goes on from them
  useEffect(() => { if (phase === "parted" || phase === "calm" || phase === "end") words.current?.focus({ preventScroll: true }); }, [phase]);

  const drop = (next: Act, many: boolean) => {
    const spread = next === 2 ? 1e-9 : 1e-6;
    setBefore(next === 2 ? track : null);
    if (next === 2) setFirst(split);
    setTrack([[0, spread]]);
    setNow({ time: 0, gap: spread });
    setAct(next);
    setCrowd(many);
    goTo("run");
    stage.current?.run(many ? CROWD : 2, spread);
  };
  const aimAgain = useCallback((next: Act) => {
    hush();
    setAct(next);
    goTo("aim");
    stage.current?.aim();
  }, [hush, goTo]);

  // ── Full screen ────────────────────────────────────────────────────────────
  const root = useRef<HTMLDivElement>(null);
  const [full, setFull] = useState<boolean | null>(null);      // null = the browser cannot
  useEffect(() => {
    const update = () => setFull(document.fullscreenEnabled ? !!document.fullscreenElement : null);
    update();
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);
  const toggleFull = () => { void (full ? document.exitFullscreen() : root.current?.requestFullscreen())?.catch(() => {}); };

  // ── Words ──────────────────────────────────────────────────────────────────
  const t = secondsText(phase === "calm" ? now.time : split, lang);
  const lessonHref = `${chapterHref(LESSON.track, LESSON.chapter, urlLang)}#${LESSON.section}`;
  const gained = split - first;

  const said = () => {
    if (phase === "aim" && act !== "free") return (
      <>
        <h1>{text.aimTitle}</h1>
        <p>{text.aimBody}</p>
        <p className="xp-ask">{text.aimQuestion}</p>
        <div className="xp-btns">
          {GUESSES.map((g) => <button key={g} type="button" onClick={() => { setGuess(g); drop(1, false); }}>{text.guess[g]}</button>)}
        </div>
      </>
    );
    if (phase === "aim") return (
      <>
        <h1>{text.freeTitle}</h1>
        <p>{text.freeBody}</p>
        <div className="xp-btns">
          <button type="button" onClick={() => drop("free", false)}>{text.drop2}</button>
          <button type="button" onClick={() => drop("free", true)}>{text.drop240}</button>
        </div>
      </>
    );
    if (phase === "run" || (phase === "parted" && act === 3)) {
      return <p className="xp-aside">{phase === "parted" ? text.parted3 : crowd ? text.run3 : act === 2 ? text.run2 : text.run1}</p>;
    }
    if (phase === "calm") return (
      <>
        <h2>{fill(text.calmTitle, { t })}</h2>
        <p>{fill(text.calmBody, { gap: gapText(now.gap, lang) })}</p>
        <div className="xp-btns"><button type="button" onClick={() => aimAgain(act === "free" ? "free" : 1)}>{text.again}</button></div>
      </>
    );
    if (phase === "end") return (
      <>
        <h2>{text.endTitle}</h2>
        <p>{text.endBody}</p>
        <div className="xp-btns">
          <Link className="main" href={lessonHref}>{text.lesson}</Link>
          <button type="button" onClick={() => aimAgain("free")}>{text.again}</button>
        </div>
      </>
    );
    if (act === 1) return (
      <>
        <h2>{fill(text.time, { t })}</h2>
        <p>{guess === "seconds" ? text.guessedRight : fill(text.guessedWrong, { guess: guess ? text.guess[guess].toLowerCase() : "" })} {text.parted1} <span className="xp-graphnote">{text.graphNote}</span></p>
        <p className="xp-ask">{text.ask2}</p>
        <div className="xp-btns"><button type="button" className="main" onClick={() => drop(2, false)}>{text.go2}</button></div>
      </>
    );
    if (act === 2) return (
      <>
        <h2>{fill(text.time, { t })}</h2>
        <p>{gained >= 0.1 ? fill(text.parted2, { d: secondsText(gained, lang) }) : text.parted2none}</p>
        <div className="xp-btns"><button type="button" className="main" onClick={() => drop(3, true)}>{text.go3}</button></div>
      </>
    );
    return (
      <>
        <h2>{fill(text.time, { t })}</h2>
        <p>{text.freeParted}</p>
        <div className="xp-btns">
          <button type="button" onClick={() => aimAgain("free")}>{text.again}</button>
          <Link href={lessonHref}>{text.lesson}</Link>
        </div>
      </>
    );
  };

  const soundLabel = tones.on ? text.soundOff : text.soundOn;
  const fullLabel = full ? text.exitFullscreen : text.fullscreen;
  return (
    <div className="xp" ref={root} data-phase={phase}>
      <canvas ref={trails} className="xp-canvas" aria-hidden="true" />
      <canvas ref={arms} className="xp-canvas xp-arms" role="img" aria-label={text.stage} tabIndex={phase === "aim" ? 0 : -1} />

      <header className="xp-bar">
        <Link href={homeHref(urlLang)} aria-label={text.home}><Mark size={34} /></Link>
        <div>
          {(["en", "pt"] as const).map((code) => (
            <button key={code} type="button" lang={code} aria-pressed={lang === code} onClick={() => setLanguage(code)}>{code.toUpperCase()}</button>
          ))}
          <button type="button" onClick={tones.toggle} aria-pressed={tones.on} aria-label={soundLabel} title={soundLabel}>
            {tones.on ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
          {full !== null && (
            <button type="button" onClick={toggleFull} aria-label={fullLabel} title={fullLabel}>
              {full ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
            </button>
          )}
        </div>
      </header>

      <main className="xp-side">
        {phase !== "aim" && phase !== "end" && (
          <div className="xp-clock">
            <b>{secondsText(phase === "parted" ? split : now.time, lang)}<small> {text.seconds}</small></b>
            <span>{text.gapLabel}: <i>{gapText(now.gap, lang)}</i></span>
          </div>
        )}
        {phase !== "aim" && !crowd && <GapGraph now={track} before={before} label={text.gapLabel} beforeLabel={text.before} lang={lang} />}
        <div className="xp-words" ref={words} tabIndex={-1} key={`${act}-${phase}`}>{said()}</div>
      </main>
    </div>
  );
}
