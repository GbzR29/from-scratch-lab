"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { Btn, Choice, Figure, Readout, Row, Slider, Sliders, useVisible } from "@/components/lesson/kit/figure";
import { choices, pick, random, type Llm, type LlmLang, type Reader, type Sampling, type Written } from "./llm";
import { ModelStatus } from "./parts";
import { ModelChoice, NextBars, START, TokenRun, heat, pct, shown, useLlm, usePageModel } from "./llmParts";

// ── What this figure shows ────────────────────────────────────────────────────
// A real language model writing, token by token, with the rules of the choice in
// the reader's hands (temperature, top-k, top-p, seed). Each written token is
// coloured by how likely the model found it. Clicking one shows what else could
// have come there, lets the reader take another path and the story continue
// from it, and shows which earlier tokens the model looked at to decide.
// The roll of each position depends only on the seed and the position, so a
// story can be written again exactly, and a branch changes only what follows it.

const LENGTH = 160;                                   // tokens written after the prompt
const FIELD = "w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[14px] text-[var(--text-main)] outline-none focus:border-[var(--primary)]";

/** The number from 0 to 1 that chooses the token at a position. */
const roll = (seed: number, at: number) => random(seed * 100003 + at)();

type View = "heat" | "attention";

export function LlmLabFigure({ t, initial }: { t?: TrackTranslations; initial?: Partial<Sampling> }) {
  const vis = useVisible<HTMLDivElement>();
  const [lang, setLang] = useState<LlmLang>(usePageModel());
  const loaded = useLlm(lang, vis.on);
  const llm = loaded.model;
  const L = (k: string, en: string) => tx(t, `figGenLlmLab_${k}`, en);

  const [prompts, setPrompts] = useState<Record<LlmLang, string>>(START);
  const [sampling, setSampling] = useState<Sampling>({ temperature: 0.8, topK: 40, topP: 0.95, ...initial });
  const [seed, setSeed] = useState(1);
  const [story, setStory] = useState<Written[]>([]);
  const [edits, setEdits] = useState<number[]>([]);    // positions chosen by hand
  const [playing, setPlaying] = useState(true);
  const [picked, setPicked] = useState<number | null>(null);
  const [view, setView] = useState<View>("heat");
  const [layer, setLayer] = useState<string>("all");
  const prompt = prompts[lang];

  const start = useMemo(() => (llm ? llm.encode(prompt) : []), [llm, prompt]);
  const ids = useMemo(() => [...start, ...story.map((w) => w.id)], [start, story]);
  const writer = useRef<Reader | null>(null);
  const inspector = useRef<Reader | null>(null);
  useEffect(() => { writer.current = llm?.reader() ?? null; inspector.current = llm?.reader() ?? null; }, [llm]);

  // A new prompt, model, seed or rule writes the story again from the start
  const restart = () => { setStory([]); setEdits([]); setPicked(null); setPlaying(true); };
  useEffect(restart, [llm, prompt, seed, sampling]);

  // ── Writing: one token per frame, so the reader sees it grow ──
  useEffect(() => {
    if (!llm || !playing || !vis.on || !start.length || story.length >= LENGTH) return;
    const id = requestAnimationFrame(() => {
      const list = choices(writer.current!.read(ids), sampling);
      const next = pick(list, roll(seed, ids.length));
      setStory((s) => [...s, { id: next, p: list.find((c) => c.id === next)!.p }]);
    });
    return () => cancelAnimationFrame(id);
  }, [llm, playing, vis.on, start, story, ids, sampling, seed]);
  useEffect(() => { if (story.length >= LENGTH) setPlaying(false); }, [story.length]);

  // ── The picked token: what else could have come, and what the model looked at ──
  const inspect = useMemo(() => {
    if (!llm || picked === null || picked < start.length || picked >= ids.length || !inspector.current) return null;
    const r = inspector.current, before = ids.slice(0, picked);
    const list = choices(r.read(before), sampling);
    const from = before.length - r.ids.length;          // first token the model still sees
    const att = r.attention();
    const weight = new Float32Array(ids.length);
    const layers = layer === "all" ? att.map((_, i) => i) : [Number(layer)];
    for (const l of layers) for (const head of att[l]) head.forEach((w, j) => { weight[from + j] += w / (layers.length * att[l].length); });
    return { list, weight, from, max: Math.max(...weight) };
  }, [llm, picked, ids, start.length, sampling, layer]);

  const branch = (id: number) => {
    if (!llm || picked === null || !inspect) return;
    const at = picked - start.length;
    setStory((s) => [...s.slice(0, at), { id, p: inspect.list.find((c) => c.id === id)!.p }]);
    setEdits((e) => [...e.filter((x) => x < picked), picked]);
    setPlaying(true);
  };

  const surprise = story.length ? story.reduce((s, w) => s - Math.log(w.p), 0) / story.length : 0;
  const tone = (i: number) => {
    if (view === "attention" && inspect) {
      if (i === picked) return "color-mix(in srgb, #d946ef 45%, transparent)";
      if (i >= picked!) return undefined;
      const w = inspect.weight[i] / (inspect.max || 1);
      return w > 0.02 ? `color-mix(in srgb, #0ea5e9 ${Math.round(70 * Math.sqrt(w))}%, transparent)` : undefined;
    }
    if (i < start.length) return "color-mix(in srgb, var(--text-muted) 18%, transparent)";
    return `color-mix(in srgb, ${heat(story[i - start.length].p)} 22%, transparent)`;
  };
  const setRule = (k: keyof Sampling) => (v: number) => setSampling((s) => ({ ...s, [k]: v }));

  return (
    <Figure
      title={L("title", "Language model laboratory")}
      head={<ModelChoice value={lang} onChange={(v) => { setLang(v); setPicked(null); }} t={t} />}
      controls={<>
        <label className="block">
          <span className="mb-1 block font-mono text-[11px] text-[var(--text-muted)]">{L("prompt", "beginning of the text")}</span>
          <input type="text" value={prompt} maxLength={200} spellCheck={false}
            onChange={(e) => setPrompts((p) => ({ ...p, [lang]: e.target.value }))} className={FIELD} />
        </label>
        <Sliders>
          <Slider label={L("temp", "temperature")} value={sampling.temperature} min={0} max={2} step={0.05} onChange={setRule("temperature")} fmt={(v) => v.toFixed(2)} />
          <Slider label="top-k" value={sampling.topK} min={1} max={200} step={1} onChange={setRule("topK")} fmt={(v) => `${v}`} />
          <Slider label="top-p" value={sampling.topP} min={0.05} max={1} step={0.01} onChange={setRule("topP")} fmt={(v) => v.toFixed(2)} />
          <Slider label={L("seed", "seed")} value={seed} min={0} max={999} step={1} onChange={setSeed} fmt={(v) => `${v}`} />
        </Sliders>
        <Row>
          <Btn onClick={() => setPlaying((p) => !p)} active={playing}>{playing ? L("pause", "pause") : L("play", "keep writing")}</Btn>
          <Btn onClick={restart}>{L("again", "write again")}</Btn>
          <Btn onClick={() => setSeed((s) => (s + 1) % 1000)}>{L("next", "next seed")}</Btn>
          <Readout>{story.length}/{LENGTH} {L("tokens", "tokens")}</Readout>
          {story.length > 0 && <Readout>{L("surprise", "mean surprise")} {surprise.toFixed(2)} · {L("perplexity", "perplexity")} {Math.exp(surprise).toFixed(1)}</Readout>}
        </Row>
      </>}
      note={L("note", "Each written token is coloured by the probability the model gave it, from red (a surprise, under 1 in 1,000) to green (expected). Click one to see the other candidates for that place; click a candidate to take that path, and the story is written again from there. The seed fixes every roll, so the same settings always write the same text. Underlined tokens were chosen by you.")}
    >
      <div ref={vis.ref} className="space-y-4 p-4">
        <div className="min-h-[14rem] text-[15px] leading-7 text-[var(--text-main)]">
          {llm && <TokenRun llm={llm} ids={ids} from={start.length} tone={tone} picked={picked}
            onPick={(i) => setPicked(i === picked ? null : i)}
            underline={(i) => edits.includes(i)}
            mark={(i) => edits.includes(i) ? <span className="sr-only"> ({L("byYou", "chosen by you")})</span> : null} />}
        </div>
        <div className="min-w-0 rounded-lg border border-[var(--border)] bg-[var(--card)] p-3">
          {!inspect && <p className="text-[13px] leading-relaxed text-[var(--text-muted)]">{L("hint", "Click a written token to open it here.")}</p>}
          {llm && inspect && picked !== null && <>
            <p className="mb-2 text-[13px] text-[var(--text-main)]">
              <span className="rounded bg-[var(--surface)] px-1.5 py-0.5 font-mono">{shown(llm.tokens[ids[picked]])}</span>{" "}
              <span className="text-[var(--text-muted)]">{L("had", "had")} {pct(story[picked - start.length].p)}</span>
            </p>
            <Row>
              <Choice value={view} onChange={setView} options={[["heat", L("others", "other candidates")], ["attention", L("looked", "what it looked at")]]} />
            </Row>
            <div className="mt-3">
              {view === "heat"
                ? <NextBars llm={llm} list={inspect.list} count={12} onPick={branch} showFinal t={t} />
                : <AttentionNote layer={layer} setLayer={setLayer} llm={llm} L={L} />}
            </div>
          </>}
        </div>
      </div>
      <ModelStatus loaded={loaded} t={t} />
    </Figure>
  );
}

function AttentionNote({ layer, setLayer, llm, L }: { layer: string; setLayer: (v: string) => void; llm: Llm; L: (k: string, en: string) => string }) {
  const options = [["all", L("allLayers", "all layers")], ...Array.from({ length: llm.layers }, (_, i) => [String(i), `${L("layer", "layer")} ${i + 1}`])] as [string, string][];
  return (
    <div className="space-y-2">
      <Row><Choice value={layer} onChange={setLayer} options={options} /></Row>
      <p className="text-[12px] leading-relaxed text-[var(--text-muted)]">
        {L("attention", "In blue, the attention of the token just before the one you picked: how much each earlier token weighed when the model chose it. It is the average of the 4 heads of the layer. Go through the layers: each one learned to look for something different.")}
      </p>
    </div>
  );
}
