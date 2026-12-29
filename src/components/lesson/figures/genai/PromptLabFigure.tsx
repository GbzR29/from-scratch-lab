"use client";

import { useEffect, useMemo, useState } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { Btn, C, Figure, Row, Slider, useVisible } from "@/components/lesson/kit/figure";
import { LAB_WORDS, encode, finalImage, readPromptLab, tokenize } from "./model";
import { ModelStatus, PROMPT_URL, Pixels, useModel } from "./parts";

// ── What this figure shows ────────────────────────────────────────────────────
// A real text-to-image diffusion model with a vocabulary of 15 words. The
// reader edits the prompt, the negative prompt and the guidance while the eight
// seeds stay the same, so every change in the images comes from the change in
// the text. Words the model never learned are shown struck out.

const COUNT = 8;
const FIELD = "w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[14px] text-[var(--text-main)] outline-none focus:border-[var(--primary)]";

export function PromptLabFigure({ t }: { t?: TrackTranslations }) {
  const vis = useVisible<HTMLDivElement>();
  const loaded = useModel(PROMPT_URL, readPromptLab, vis.on);
  const L = (k: string, en: string) => tx(t, `figGenLab_${k}`, en);
  const [typed, setTyped] = useState<string | null>(null);   // null: the page's own first prompt
  const [negative, setNegative] = useState("");
  const [w, setW] = useState(2);
  const [first, setFirst] = useState(0);
  const [images, setImages] = useState<(Float32Array | null)[]>(() => Array(COUNT).fill(null));
  const prompt = typed ?? L("start", "a small red moon");
  const net = loaded.model;

  // The model only sees which known words are present: other edits need no new images
  const key = useMemo(() => `${encode(prompt).join("")}|${encode(negative).join("")}`, [prompt, negative]);

  // One image per frame, so that typing and sliding stay smooth
  useEffect(() => {
    if (!net) return;
    const [cond, neg] = key.split("|").map((bits) => Float32Array.from(bits, Number));
    let i = 0, id = requestAnimationFrame(function next() {
      const data = finalImage(net, { cond, negative: neg, seed: first + i, guidance: w }), k = i;
      setImages((old) => old.map((im, j) => (j === k ? data : im)));
      if (++i < COUNT) id = requestAnimationFrame(next);
    });
    return () => cancelAnimationFrame(id);
  }, [net, key, w, first]);

  const experiments: [string, string][] = [
    [L("e1", "a moon"), ""],
    [L("e2", "a big blue star at the top"), ""],
    [L("e3", "small, white, on the left"), ""],
    [L("e4", "a heart without red"), ""],
    [L("e5", "a heart"), L("e5n", "red")],
    [L("e6", "a red and blue star"), ""],
    [L("e7", "a majestic cat, masterpiece, 8k"), ""],
    // One list of words, so the same eight images: the lesson attribute-binding starts from this pair
    [L("e8", "red moon left, blue star right"), ""],
    [L("e9", "blue moon left, red star right"), ""],
  ];
  const strip = (text: string) => tokenize(text).map(({ text: word, word: id }, i) => (
    <span key={i} title={id < 0 ? L("unknown", "not in the vocabulary: ignored") : LAB_WORDS[id]}
      className={`rounded px-1.5 py-0.5 font-mono text-[11px] ${id < 0 ? "line-through opacity-60" : ""}`}
      style={{ color: id < 0 ? C.muted : C.green, background: id < 0 ? "var(--surface)" : "color-mix(in srgb, #22c55e 12%, transparent)" }}>{word}</span>
  ));

  return (
    <Figure
      title={L("title", "Prompt laboratory")}
      controls={<>
        <label className="block">
          <span className="mb-1 block font-mono text-[11px] text-[var(--text-muted)]">{L("prompt", "prompt")}</span>
          <input type="text" value={prompt} maxLength={120} spellCheck={false} onChange={(e) => setTyped(e.target.value)} className={FIELD} />
        </label>
        <Row>{strip(prompt)}{tokenize(prompt).length === 0 && <span className="font-mono text-[11px] text-[var(--text-muted)]">{L("empty", "empty prompt: the model chooses everything")}</span>}</Row>
        <label className="block">
          <span className="mb-1 block font-mono text-[11px] text-[var(--text-muted)]">{L("negative", "negative prompt")}</span>
          <input type="text" value={negative} maxLength={120} spellCheck={false} onChange={(e) => setNegative(e.target.value)} className={FIELD} />
        </label>
        {negative && <Row>{strip(negative)}</Row>}
        <Slider label={L("guidance", "guidance w")} value={w} min={0} max={6} step={0.5} onChange={setW} fmt={(v) => v.toFixed(1)} />
        <Slider label={L("seeds", "first seed")} value={first} min={0} max={999} step={1} onChange={setFirst} fmt={(v) => `${v}`} />
        <Row>
          <span className="font-mono text-[11px] text-[var(--text-muted)]">{L("try", "try")}</span>
          {experiments.map(([p, n]) => (
            <Btn key={p + n} active={prompt === p && negative === n} onClick={() => { setTyped(p); setNegative(n); }}>{p}{n && ` − ${n}`}</Btn>
          ))}
        </Row>
      </>}
      note={L("note", "This is a diffusion model with a text input, trained for this page and running in your browser. It knows 15 words: moon, planet, star, heart; red, yellow, green, blue, white; small, big; left, right, top, bottom. Words it knows turn green, the others are crossed out and change nothing. The eight images keep their seeds, so whatever changes is the work of your words.")}
    >
      <div ref={vis.ref} className="p-4">
        <div className="mx-auto grid max-w-[560px] grid-cols-4 gap-2">
          {images.map((data, i) => <Pixels key={i} data={data} label={`${prompt}, seed ${first + i}`} />)}
        </div>
      </div>
      <ModelStatus loaded={loaded} t={t} />
    </Figure>
  );
}
