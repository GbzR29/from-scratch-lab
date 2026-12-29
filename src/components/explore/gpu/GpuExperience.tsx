"use client";

// ── Inside the GPU, full screen (/explore/gpu) ───────────────────────────────
// One triangle through the pipeline, from the bytes of the buffer to the framebuffer.
// Everything the visitor changes lives in one Scene; lib/gpu/pipeline.ts computes every
// stage from it, stage.ts draws the moment and Panels.tsx shows and changes the numbers.

import "@/styles/explore.css";
import "@/styles/gpu.css";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { registerSettings, takeCarried } from "@/components/lesson/kit/liveSettings";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useUrlLang } from "@/lib/i18n/useUrlLang";
import { EXPERIENCES } from "@/lib/explore/experiences";
import { GPU_TEXT } from "@/lib/explore/gpuText";
import { heightOf, placeVertex, run as runPipeline, startScene, type Scene } from "@/lib/gpu/pipeline";
import { chapterHref } from "@/lib/tracks/urls";
import { ExploreBar } from "../ExploreBar";
import { StagePanel } from "./Panels";
import { createStage, LAST, type Stage } from "./stage";
import { Timeline, type TimelineHandle } from "./Timeline";
import type { Picked } from "./view";

/** What goes along when the language changes, which opens another page (liveSettings.ts). */
interface Kept { inside: boolean; at: number; scene: Scene; changed: boolean; picked: Picked }
const START: Kept = { inside: false, at: LAST, scene: startScene(), changed: false, picked: { float: 0, vertex: 0, pixel: { i: 16, j: 9 } } };
const pack = (k: Kept) => JSON.stringify({ ...k, scene: { ...k.scene, bytes: [...k.scene.bytes] } });
function unpack(s: string): Kept {
  const k = JSON.parse(s);
  return { ...k, scene: { ...k.scene, bytes: Uint8Array.from(k.scene.bytes) } };
}

export default function GpuExperience() {
  const { language } = useLanguage();
  const lang = language === "pt" ? "pt" : "en", text = GPU_TEXT[lang];
  const { track, chapter, section } = EXPERIENCES.gpu.lesson;
  const lessonHref = `${chapterHref(track, chapter, useUrlLang())}#${section}`;

  const [inside, setInside] = useState(START.inside);            // past the first words
  const [at, setAt] = useState(START.at);                        // the nearest stage
  const [scene, setScene] = useState(START.scene), [changed, setChanged] = useState(START.changed);
  const [picked, setPicked] = useState(START.picked);
  const run = useMemo(() => runPipeline(scene), [scene]);

  const root = useRef<HTMLDivElement>(null), back = useRef<HTMLCanvasElement>(null), front = useRef<HTMLCanvasElement>(null), panel = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null), line = useRef<TimelineHandle>(null);

  const change = (next: (s: Scene) => Scene) => { setScene(next); setChanged(true); };
  useEffect(() => {
    const s = createStage(back.current!, front.current!, window.matchMedia("(prefers-reduced-motion: reduce)").matches, {
      at: (t, playing) => { setAt(Math.round(t)); line.current?.show(t, playing); },
      vertex: (i, p) => { setScene((old) => placeVertex(old, i, p)); setChanged(true); },
      pick: (what) => setPicked((old) => ({ ...old, ...what })),
    });
    stage.current = s;
    return () => s.destroy();
  }, []);
  const now = useRef(pack(START));
  useEffect(() => {
    const leave = registerSettings("gpu", () => now.current), carried = takeCarried("gpu");
    if (carried) {
      const k = unpack(carried);
      setInside(k.inside); setAt(k.at); setScene(k.scene); setChanged(k.changed); setPicked(k.picked);
      stage.current?.seek(k.at);
    }
    return leave;
  }, []);
  useEffect(() => { now.current = pack({ inside, at, scene, changed, picked }); }, [inside, at, scene, changed, picked]);

  const number = useMemo(() => (x: number, digits = 2) => {
    if (!Number.isFinite(x)) return Number.isNaN(x) ? "NaN" : x < 0 ? "−∞" : "∞";
    const big = Math.abs(x) >= 1e4, s = (big ? x.toExponential(1).replace("e+", "e") : x.toFixed(digits)).replace(/^-(?=[0.]+$)/, "").replace("-", "−");
    return lang === "pt" ? s.replace(".", ",") : s;
  }, [lang]);
  useEffect(() => { stage.current?.set({ scene, run, picked, number, bare: !inside }); }, [scene, run, picked, number, inside]);

  // Every stage starts from the top of its panel
  useEffect(() => { panel.current?.scrollTo(0, 0); }, [at, inside]);

  const adjust = (next: Partial<Scene>) => {
    // The chosen pixel stays in the same place of the picture
    if (next.width) setPicked((old) => ({ ...old, pixel: {
      i: Math.floor(((old.pixel.i + 0.5) / scene.width) * next.width!), j: Math.floor(((old.pixel.j + 0.5) / heightOf(scene.width)) * heightOf(next.width!)) } }));
    change((old) => ({ ...old, ...next }));
  };
  const begin = () => { setInside(true); stage.current?.go(0); };
  const s = text.stages[at];

  return (
    <div className="xp gp" ref={root} data-inside={inside || undefined}>
      <canvas ref={back} className="xp-canvas" aria-hidden="true" />
      <ExploreBar root={root} />
      <canvas ref={front} className="gp-stage" role="application" tabIndex={0} aria-label={`${s.drawing} ${text.byKeys} ${s.keys}`} />
      <main className="gp-panel" >
        {!inside ? (
          <div className="xp-words">
            <h1>{text.aimTitle}</h1>
            <p>{text.aimBody}</p>
            <div className="xp-btns"><button type="button" className="main" onClick={begin}>{text.start}</button></div>
          </div>
        ) : (
          <>
            <div className="gp-scroll" ref={panel}>
              <div className="gp-words" key={at} aria-live="polite">
                <h1>{s.name}</h1>
                <p>{s.words}</p>
              </div>
              <StagePanel stage={at} scene={scene} run={run} picked={picked} text={text} number={number} comma={lang === "pt" ? ";" : ","} change={adjust} />
            </div>
            <div className="xp-btns">
              {at < LAST ? <button type="button" className="main" onClick={() => stage.current?.go(at + 1)}>{text.next}: {text.stages[at + 1].name}</button>
                : <><Link className="main" href={lessonHref}>{text.lesson}</Link><button type="button" className="gp-again" onClick={() => stage.current?.go(0)}>{text.again}</button></>}
              {changed && <button type="button" onClick={() => { setScene(startScene()); setChanged(false); setPicked((p) => ({ ...p, pixel: START.picked.pixel })); }}>{text.reset}</button>}
            </div>
          </>
        )}
      </main>
      {inside && <Timeline ref={line} stage={stage} at={at} text={text} />}
    </div>
  );
}
