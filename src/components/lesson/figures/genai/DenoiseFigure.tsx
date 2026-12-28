"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { Btn, C, Choice, Figure, Readout, Row, Slider, f2, useFrame, useVisible } from "@/components/lesson/kit/figure";
import { Transport } from "@/components/lesson/kit/Transport";
import { ICON_BYTES, generate, level, readIcons, type Denoiser } from "./model";
import { ICONS_URL, ModelStatus, Pixels, forScreen, iconNames, oneHot, useModel } from "./parts";

// ── What this figure shows ────────────────────────────────────────────────────
// Reverse diffusion with the trained icon model, one step at a time: the noisy
// image, the clean image the network sees in it, and where the walk ends.
// With `own`, the reader can open the weights.bin that diffusion.py wrote: the
// file is read here and never leaves the browser.

const COUNTS = ["1", "2", "4", "8", "24"] as const;

export function DenoiseFigure({ t, own = false }: { t?: TrackTranslations; own?: boolean }) {
  const vis = useVisible<HTMLDivElement>();
  const loaded = useModel(ICONS_URL, readIcons, vis.on);
  const [mine, setMine] = useState<Denoiser | null>(null);
  const [wrong, setWrong] = useState(false);
  const [cls, setCls] = useState(1);                       // 3 = no class
  const [seed, setSeed] = useState(208);   // a planet whose end is far from the first guess
  const [count, setCount] = useState<(typeof COUNTS)[number]>("24");
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const clock = useRef(0);
  const file = useRef<HTMLInputElement>(null);
  const L = (k: string, en: string) => tx(t, `figGenStep_${k}`, en);

  const net = mine ?? loaded.model;
  const steps = Number(count), k = Math.min(step, steps);
  const frames = useMemo(() => net && generate(net, { cond: oneHot(cls), seed, steps }), [net, cls, seed, steps]);
  const { a, s } = level(k, steps);
  const now = useMemo(() => frames && forScreen(frames[k].x, a, s), [frames, k, a, s]);

  useFrame(playing && vis.on && !!net, (dt) => {
    clock.current += dt;
    if (clock.current < Math.max(0.12, 1.2 / steps)) return;
    clock.current = 0;
    if (k + 1 >= steps) setPlaying(false);
    setStep(Math.min(steps, k + 1));
  });

  const play = () => {
    if (!playing && k >= steps) setStep(0);
    clock.current = 0;
    setPlaying((v) => !v);
  };
  const open = async (f: File | undefined) => {
    if (!f) return;
    try {
      if (f.size !== ICON_BYTES) throw new Error("size");
      setMine(readIcons(await f.arrayBuffer()));
      setWrong(false);
    } catch { setWrong(true); }
  };

  const panel = (data: Float32Array | null, title: ReactNode, sub: ReactNode, label: string) => (
    <div>
      <Pixels data={data} label={label} />
      <p className="mt-1.5 text-center text-[11.5px] font-semibold text-[var(--text-main)]">{title}</p>
      <p className="text-center font-mono text-[10px] text-[var(--text-muted)]">{sub}</p>
    </div>
  );

  return (
    <Figure
      title={own ? L("ownTitle", "Run the weights you trained") : L("title", "Reverse diffusion, step by step")}
      head={<>{[...iconNames(t), L("any", "no class")].map((name, c) => <Btn key={c} active={cls === c} onClick={() => setCls(c)}>{name}</Btn>)}</>}
      controls={<>
        <Slider label={L("step", "step")} value={k} min={0} max={steps} step={1} onChange={(v) => { setPlaying(false); setStep(v); }} fmt={(v) => `${v} / ${steps}`} />
        <Slider label="seed" value={seed} min={0} max={999} step={1} onChange={setSeed} fmt={(v) => `${v}`} />
        <Row>
          <span className="text-[11px] font-mono text-[var(--text-muted)]">{L("steps", "number of steps")}</span>
          <Choice value={count} onChange={(v) => { setPlaying(false); setCount(v); setStep(Number(v)); }} options={COUNTS.map((c) => [c, c] as const)} />
        </Row>
        <Row>
          <Readout color={C.teal}>a = {f2(a, 3)}</Readout>
          <Readout color={C.amber}>s = {f2(s, 3)}</Readout>
        </Row>
        {own && (
          <Row>
            <Btn onClick={() => file.current?.click()}>{L("open", "open my weights.bin")}</Btn>
            {mine && <Btn onClick={() => setMine(null)}>{L("back", "back to the site's model")}</Btn>}
            <input ref={file} type="file" accept=".bin" className="hidden" onChange={(e) => { open(e.target.files?.[0]); e.target.value = ""; }} />
            <Readout color={wrong ? C.red : mine ? C.green : undefined}>
              {wrong ? L("wrong", "this is not a weights.bin with HIDDEN = 128") : mine ? L("yours", "your model") : L("site", "the site's model")}
            </Readout>
          </Row>
        )}
      </>}
      note={own
        ? L("ownNote", "Train the program of this lesson, press \"open my weights.bin\" and choose the file it wrote. The figure then runs your network instead of the site's. The file is read by this page only: nothing is uploaded. It must come from the unchanged network sizes, 332 288 bytes.")
        : L("note", "Press play. On the left, the image at this step; in the middle, the clean image the network believes is hidden in it. At step 0 that guess is a blur, the average of every drawing that could be under the noise, and it sharpens as the noise leaves. Now choose 1 step: the walk ends on that first blur. Choose \"no class\" with 1 step and the average mixes a moon, a planet and a star. The steps exist because one guess from pure noise can only be an average.")}
    >
      <div ref={vis.ref}>
        <div className="mx-auto grid max-w-[600px] grid-cols-3 gap-3 p-4">
          {panel(now, L("now", "image now"), <>x, {L("step", "step")} {k}</>, L("now", "image now"))}
          {panel(frames && frames[k].clean, L("guess", "network's guess"), L("guessSub", "clean image"), L("guess", "network's guess"))}
          {panel(frames && frames[steps].x, L("end", "where it ends"), <>{L("step", "step")} {steps}</>, L("end", "where it ends"))}
        </div>
        {mine ? null : <ModelStatus loaded={loaded} t={t} />}
        <Transport t={t} playing={playing} onPlay={play}
          onStep={() => { setPlaying(false); setStep(Math.min(steps, k + 1)); }}
          onBack={() => { setPlaying(false); setStep(Math.max(0, k - 1)); }}
          onReset={() => { setPlaying(false); setStep(0); }}
          readout={`${k} / ${steps}`} />
      </div>
    </Figure>
  );
}
