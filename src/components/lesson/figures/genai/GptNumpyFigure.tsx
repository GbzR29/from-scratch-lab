"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { Btn, C, Figure, Readout, Row, Slider, f2, useFrame, useVisible } from "@/components/lesson/kit/figure";
import { useGrouped } from "@/components/lesson/kit/localNumbers";
import { random, type LlmLang } from "./llm";
import { drawChar, encode, nextChar, readGpt, type TinyGpt } from "./gptNumpy";
import { ModelStatus, useModel } from "./parts";
import { ModelChoice, START, usePageModel } from "./llmParts";

// ── What this figure shows ────────────────────────────────────────────────────
// The GPT of the lesson's Python program, run in the page: the site's copy
// trained on Sherlock Holmes or Dom Casmurro, or the gpt.bin the reader trained
// (read here, never uploaded). It writes LENGTH characters, a few per frame,
// each drawn at the chosen temperature; under the text, the training log the
// file carries: the loss on the batches and on the tenth of the book it never saw.

const LENGTH = 400;
const PER_FRAME = 4;
const FIELD = "w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[14px] text-[var(--text-main)] outline-none focus:border-[var(--primary)]";
const urlOf = (lang: LlmLang) => `/models/gpt-numpy-${lang}.bin`;

export function GptNumpyFigure({ t }: { t?: TrackTranslations }) {
  const grouped = useGrouped();
  const vis = useVisible<HTMLDivElement>();
  const [lang, setLang] = useState<LlmLang>(usePageModel());
  const loaded = useModel<TinyGpt>(urlOf(lang), readGpt, vis.on);
  const [mine, setMine] = useState<TinyGpt | null>(null);
  const [wrong, setWrong] = useState(false);
  const [prompts, setPrompts] = useState<Record<LlmLang, string>>(START);
  const [temperature, setTemperature] = useState(0.8);
  const [seed, setSeed] = useState(1);
  const [ids, setIds] = useState<number[]>([]);
  const file = useRef<HTMLInputElement>(null);
  const L = (k: string, en: string) => tx(t, `figGenGpt_${k}`, en);

  const gpt = mine ?? loaded.model;
  const prompt = prompts[lang];
  // The prompt's known characters; with none, a new line (the start of a paragraph)
  const start = useMemo(() => {
    if (!gpt) return [];
    const known = encode(gpt, prompt);
    return known.length ? known : [Math.max(0, gpt.chars.indexOf("\n"))];
  }, [gpt, prompt]);

  // A new model, beginning, temperature or seed writes the text again
  useEffect(() => { setIds([]); }, [gpt, start, temperature, seed]);

  useFrame(vis.on && !!gpt && ids.length < LENGTH, () => {
    if (!gpt) return;
    const next = [...ids];
    for (let k = 0; k < PER_FRAME && next.length < LENGTH; k++) {
      const p = nextChar(gpt, [...start, ...next], temperature);
      next.push(drawChar(p, random(seed * 100003 + next.length)()));
    }
    setIds(next);
  });

  const open = async (f: File | undefined) => {
    if (!f) return;
    try {
      setMine(readGpt(await f.arrayBuffer()));
      setWrong(false);
    } catch { setWrong(true); }
  };

  const last = gpt?.log.at(-1);
  const text = gpt ? [...start, ...ids].map((i) => gpt.chars[i]).join("") : "";

  return (
    <Figure
      title={L("title", "The GPT of gpt.py, running in the page")}
      head={mine ? null : <ModelChoice value={lang} onChange={setLang} t={t} />}
      controls={<>
        <label className="block">
          <span className="mb-1 block font-mono text-[11px] text-[var(--text-muted)]">{L("prompt", "beginning of the text")}</span>
          <input type="text" value={prompt} maxLength={60} spellCheck={false}
            onChange={(e) => setPrompts((p) => ({ ...p, [lang]: e.target.value }))} className={FIELD} />
        </label>
        <Slider label={L("temp", "temperature")} value={temperature} min={0.1} max={2} step={0.05} onChange={setTemperature} fmt={(v) => f2(v, 2)} />
        <Row>
          <Btn onClick={() => setSeed((s) => s + 1)}>{L("again", "write again")}</Btn>
          <Readout>seed {seed}</Readout>
        </Row>
        <Row>
          <Btn onClick={() => file.current?.click()}>{L("open", "open my gpt.bin")}</Btn>
          {mine && <Btn onClick={() => setMine(null)}>{L("back", "back to the site's model")}</Btn>}
          <input ref={file} type="file" accept=".bin" className="hidden" onChange={(e) => { open(e.target.files?.[0]); e.target.value = ""; }} />
          <Readout color={wrong ? C.red : mine ? C.green : undefined}>
            {wrong ? L("wrong", "this is not a gpt.bin") : mine ? L("yours", "your model") : L("site", "the site's model")}
          </Readout>
        </Row>
        {gpt && (
          <Row>
            <Readout>{grouped(gpt.params)} {L("params", "parameters")}</Readout>
            <Readout>{gpt.chars.length} {L("chars", "characters")}</Readout>
            {last && <Readout color={C.teal}>{L("unseen", "loss on unseen text")} {f2(last[2], 2)}</Readout>}
          </Row>
        )}
      </>}
      note={L("note", "Each character is drawn from the probabilities the network gives after the ones before it; it sees only the last 64. Run gpt.py, press \"open my gpt.bin\" and choose the file it wrote: the figure runs your network instead of the site's, and the curve is your training. The file is read by this page only: nothing is uploaded.")}
    >
      <div ref={vis.ref} className="space-y-4 p-4">
        <p className="min-h-[12rem] whitespace-pre-wrap break-words font-serif text-[15px] leading-7 text-[var(--text-main)]">
          {text}{gpt && ids.length < LENGTH && <span className="text-[var(--text-muted)]">▍</span>}
        </p>
        {mine ? null : <ModelStatus loaded={loaded} t={t} />}
        {gpt && gpt.log.length > 1 && <Curve log={gpt.log} t={t} />}
      </div>
    </Figure>
  );
}

/** The training log as two lines: the batch loss and the loss on unseen text. */
function Curve({ log, t }: { log: TinyGpt["log"]; t?: TrackTranslations }) {
  const grouped = useGrouped();
  const W = 600, H = 120, P = 28;
  const steps = log.at(-1)![0], top = Math.ceil(Math.max(...log.map((r) => Math.max(r[1], r[2]))));
  const x = (s: number) => P + (s / steps) * (W - P - 8);
  const y = (v: number) => 8 + (1 - v / top) * (H - 30);
  const line = (k: 1 | 2) => log.map((r, i) => `${i ? "L" : "M"}${x(r[0]).toFixed(1)} ${y(r[k]).toFixed(1)}`).join("");
  const L = (k: string, en: string) => tx(t, `figGenGpt_${k}`, en);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={L("curveAria", "Loss during training, on the batches and on unseen text")}>
      {[0, top / 2, top].map((v) => (
        <g key={v}>
          <line x1={P} x2={W - 8} y1={y(v)} y2={y(v)} stroke="currentColor" opacity={0.12} />
          <text x={P - 5} y={y(v) + 3.5} textAnchor="end" fontSize="10" fill="currentColor" opacity={0.6} fontFamily="monospace">{v}</text>
        </g>
      ))}
      <path d={line(1)} fill="none" stroke={C.amber} strokeWidth={1.6} />
      <path d={line(2)} fill="none" stroke={C.teal} strokeWidth={1.6} />
      <text x={P} y={H - 6} fontSize="10.5" fill="currentColor" opacity={0.7} fontFamily="monospace">{L("step", "step")} 0</text>
      <text x={W - 8} y={H - 6} textAnchor="end" fontSize="10.5" fill="currentColor" opacity={0.7} fontFamily="monospace">{grouped(steps)}</text>
      <text x={W / 2 - 8} y={H - 6} textAnchor="end" fontSize="10.5" fill={C.amber} fontFamily="monospace">{L("batch", "loss on the batch")}</text>
      <text x={W / 2 + 8} y={H - 6} fontSize="10.5" fill={C.teal} fontFamily="monospace">{L("unseenLine", "on unseen text")}</text>
    </svg>
  );
}
