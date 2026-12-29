"use client";

import { useMemo, useRef, useState } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { Btn, C, Choice, Figure, Readout, Row, Slider, Sliders, useFrame, useVisible } from "@/components/lesson/kit/figure";
import { ShareLinkBtn, useFromLink } from "@/components/lesson/kit/shareLink";
import { Transport } from "@/components/lesson/kit/Transport";
import {
  HALF, MAX_SEED, SCENE_LINK, SCENE_START, SCENE_STEPS, difference, judge, paintScene, readComposition, sameScene, sceneCode, sceneFromLink, sceneToLink, swapColours, toRows,
  type Scene,
} from "./composition";
import { level } from "./model";
import { ModelStatus, Pixels, SCENE_URL, forScreen, useModel } from "./parts";

// ── What this figure shows ────────────────────────────────────────────────────
// One network, one noise, four images: scene A and scene B (A with the colours
// swapped), each asked for in two codes. In the first row the code is a list of
// the words present, the same for A and B, so the images are the same too. In
// the second each object has its own 8 numbers. The reader can predict before
// moving away from step 0. Under each finished image, what the judge reads in it.

const SELECT = "min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5 text-[13px] text-[var(--text-main)] outline-none focus-visible:border-[var(--primary)]";
const DOTS = ["#ff4d45", "#3f97ff", "#ffcc20", "#2bf094"];
const MARKS = ["☾", "★", "♥", "■"];

type Guess = "both" | "second" | "none";

export function CompositionFigure({ t }: { t?: TrackTranslations }) {
  const vis = useVisible<HTMLDivElement>();
  const loaded = useModel(SCENE_URL, readComposition, vis.on);
  const [{ scene, seed, step }, setAll] = useState(SCENE_START);
  const [guess, setGuess] = useState<Guess | null>(null);
  const [playing, setPlaying] = useState(false);
  const clock = useRef(0);
  const L = (k: string, en: string) => tx(t, `figGenScene_${k}`, en);
  useFromLink(SCENE_LINK, (value) => setAll(sceneFromLink(value)));

  const net = loaded.model;
  const scenes = useMemo(() => [scene, swapColours(scene)], [scene]);
  // rows: loose words, by object; columns: A, B
  const runs = useMemo(() => net && [true, false].map((loose) => scenes.map((s) => paintScene(net, s, seed, loose))), [net, scenes, seed]);
  const images = useMemo(() => {
    const { a, s } = level(step, SCENE_STEPS);
    return runs?.map((row) => row.map((frames) => toRows(forScreen(frames[step].x, a, s))));
  }, [runs, step]);

  useFrame(playing && vis.on && !!net, (dt) => {
    clock.current += dt;
    if (clock.current < 0.17) return;
    clock.current = 0;
    if (step + 1 >= SCENE_STEPS) setPlaying(false);
    setAll((v) => ({ ...v, step: Math.min(SCENE_STEPS, v.step + 1) }));
  });
  const goTo = (k: number) => {
    setPlaying(false);
    setAll((v) => ({ ...v, step: Math.max(0, Math.min(SCENE_STEPS, k)) }));
  };
  const play = () => {
    if (!playing && step >= SCENE_STEPS) goTo(0);
    clock.current = 0;
    setPlaying((v) => !v);
  };
  const open = (next: Scene, nextSeed = seed) => {
    setPlaying(false);
    setAll({ scene: next, seed: nextSeed, step: SCENE_STEPS });
  };

  const shapes = [L("moon", "moon"), L("star", "star"), L("heart", "heart"), L("square", "square")];
  const colours = [L("red", "red"), L("blue", "blue"), L("yellow", "yellow"), L("green", "green")];
  const things = [
    [L("o00", "red moon"), L("o01", "blue moon"), L("o02", "yellow moon"), L("o03", "green moon")],
    [L("o10", "red star"), L("o11", "blue star"), L("o12", "yellow star"), L("o13", "green star")],
    [L("o20", "red heart"), L("o21", "blue heart"), L("o22", "yellow heart"), L("o23", "green heart")],
    [L("o30", "red square"), L("o31", "blue square"), L("o32", "yellow square"), L("o33", "green square")],
  ];
  const say = ([f, c, g, d]: Scene) => `${things[f][c]} + ${things[g][d]}`;
  const codes = [L("loose", "loose words"), L("byObject", "by object")];

  const done = step === SCENE_STEPS, control = scene[1] === scene[3];
  const truth: Guess = control ? "none" : "second";
  const status = !done
    ? step === 0 ? L("atZero", "Four copies of the same noise. Make your prediction and press play.") : L("onTheWay", "The same network draws all four images, each from its own 16 numbers.")
    : control ? L("control", "Equal colours: A and B are the same scene, so nothing should change in either row. This is the control.")
      : L("result", "In the first row A and B are the same image: the list of words was already the same. In the second, the colours changed places.");

  const pick = (i: number, label: string, options: string[]) => (
    <select key={i} aria-label={label} value={scene[i]} className={SELECT}
      onChange={(e) => {
        const next = [...scene] as [number, number, number, number];
        next[i] = Number(e.target.value);
        setAll((v) => ({ ...v, scene: next }));
      }}>
      {options.map((name, k) => <option key={k} value={k}>{name}</option>)}
    </select>
  );

  return (
    <Figure
      title={L("title", "One noise, two scenes, two codes")}
      head={<ShareLinkBtn id={SCENE_LINK} value={() => sceneToLink({ scene, seed, step })} t={t} />}
      controls={<>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <span className="mb-1 block font-mono text-[11px] text-[var(--text-muted)]">{L("left", "scene A, on the left")}</span>
            <div className="flex gap-2">{pick(0, L("leftShape", "shape on the left"), shapes)}{pick(1, L("leftColour", "colour on the left"), colours)}</div>
          </div>
          <div>
            <span className="mb-1 block font-mono text-[11px] text-[var(--text-muted)]">{L("right", "scene A, on the right")}</span>
            <div className="flex gap-2">{pick(2, L("rightShape", "shape on the right"), shapes)}{pick(3, L("rightColour", "colour on the right"), colours)}</div>
          </div>
        </div>
        <Sliders>
          <Slider label={L("step", "step")} value={step} min={0} max={SCENE_STEPS} step={1} onChange={goTo} fmt={(v) => `${v} / ${SCENE_STEPS}`} />
          <Slider label="seed" value={seed} min={0} max={MAX_SEED} step={1} onChange={(v) => setAll((old) => ({ ...old, seed: v }))} fmt={(v) => `${v}`} />
        </Sliders>
        <Row>
          <span className="font-mono text-[11px] text-[var(--text-muted)]">{L("try", "try")}</span>
          <Btn onClick={() => open([0, 0, 1, 0])}>{L("tryControl", "equal colours")}</Btn>
          <Btn onClick={() => open([0, 0, 0, 1])}>{L("tryMoons", "two moons")}</Btn>
          <Btn onClick={() => open([3, 3, 3, 2], 0)}>{L("tryMistake", "the judge's mistake")}</Btn>
          <Btn onClick={() => { setPlaying(false); setGuess(null); setAll(SCENE_START); }}>{L("reset", "start over")}</Btn>
        </Row>
      </>}
      note={L("note", "Scene B is always scene A with the two colours swapped. You choose which object goes on which side: the model receives numbers, and reads no sentence. The strips show those 16 numbers, with the ones lit. The difference is the average distance between the values of A and B at this step, and 0 means that every value is equal. The judge is a small program that compares each half with four outlines and four colours. It always gives an answer, even for a smudge, and it can be wrong.")}
    >
      <div ref={vis.ref} className="mx-auto max-w-[640px] space-y-4 p-4">
        <div className="space-y-1.5">
          <p className="font-mono text-[11px] text-[var(--text-muted)]">{L("predict", "swap the colours: which rows will change?")}</p>
          <div className="flex flex-wrap items-center gap-1.5">
            <Choice<Guess> value={guess ?? ("" as Guess)} onChange={setGuess} options={[["both", L("gBoth", "both")], ["second", L("gSecond", "only the second")], ["none", L("gNone", "neither")]]} />
            {guess && done && <Readout color={guess === truth ? C.green : C.amber}>{guess === truth ? L("gRight", "✓ as you predicted") : L("gWrong", "not what you predicted")}</Readout>}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-x-3 text-[12px] font-semibold text-[var(--text-main)]">
          {scenes.map((s, col) => <p key={col}><span className="font-mono text-[var(--primary)]">{"AB"[col]}</span> · {say(s)}</p>)}
        </div>
        {codes.map((code, row) => {
          const gap = runs && difference(runs[row][0][step].x, runs[row][1][step].x);
          return (
            <section key={row} aria-label={code}>
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[12px] font-semibold text-[var(--text-main)]">{row + 1} · {code}</span>
                {gap !== null && <Readout color={gap === 0 ? C.amber : C.green}>{gap === 0 ? L("equal", "A = B, difference 0") : `${L("difference", "difference")} ${gap < 0.0005 ? "< 0.001" : gap.toFixed(3)}`}</Readout>}
              </div>
              <div className="grid grid-cols-2 gap-x-3">
                {scenes.map((asked, col) => {
                  const read = done && runs ? judge(runs[row][col][step].x) : null, name = `${"AB"[col]}, ${code}`;
                  return (
                    <div key={col} className="min-w-0">
                      <Pixels data={images?.[row][col] ?? null} n={2 * HALF} rows={HALF} label={read ? `${name}: ${say(read)}` : `${name}, ${L("step", "step")} ${step}`} />
                      <CodeStrip code={sceneCode(asked, row === 0)} label={`${L("numbers", "the 16 numbers of")} ${name}`} />
                      <p className="mt-1 min-h-[2.6em] text-[11px] leading-snug text-[var(--text-muted)]">
                        {read && <>{L("judge", "the judge reads")}: {say(read)} <span style={{ color: sameScene(read, asked) ? C.green : C.red }}>{sameScene(read, asked) ? L("asAsked", "✓ as asked") : L("notAsked", "✗ not as asked")}</span></>}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
        <p role="status" className="min-h-[3em] text-center text-[12px] text-[var(--text-main)]">{status}</p>
      </div>
      <ModelStatus loaded={loaded} t={t} />
      <Transport t={t} playing={playing} onPlay={play} onStep={() => goTo(step + 1)} onBack={() => goTo(step - 1)} onReset={() => goTo(0)} readout={`${step} / ${SCENE_STEPS}`} />
    </Figure>
  );
}

/** The condition as two blocks of 8 cells: four shapes, four colours. */
function CodeStrip({ code, label }: { code: Float32Array; label: string }) {
  return (
    <div role="img" aria-label={`${label}: ${Array.from(code).join(" ")}`} className="mt-1.5 grid gap-1 sm:grid-cols-2 sm:gap-1.5">
      {[0, 8].map((from) => (
        <div key={from} className="grid grid-cols-8 overflow-hidden rounded border border-[var(--border)]">
          {Array.from({ length: 8 }, (_, i) => {
            const on = code[from + i] === 1;
            return (
              <span key={i} className="flex aspect-square min-w-0 items-center justify-center text-[10px] leading-none"
                style={{ background: on ? "color-mix(in srgb, var(--primary) 22%, transparent)" : undefined, color: "var(--text-main)", opacity: on ? 1 : 0.22 }}>
                {i < 4 ? MARKS[i] : <i className="block h-[55%] w-[55%] rounded-full" style={{ background: DOTS[i - 4] }} />}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}
