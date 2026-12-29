"use client";

import { useMemo, useState } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { Btn, Figure, Readout, Row, Slider, Sliders, useVisible } from "@/components/lesson/kit/figure";
import { choices, pick, random, type LlmLang, type Sampling } from "./llm";
import { SAMPLING_CONTEXTS } from "./llmTexts";
import { ModelStatus } from "./parts";
import { ModelChoice, pct, shown, useLlm, usePageModel } from "./llmParts";

// ── What this figure shows ────────────────────────────────────────────────────
// One real distribution of the next token, and the three rules that reshape it
// before the roll: the faint bar is the model's probability, the solid one what
// is left after temperature, top-k and top-p. A hundred rolls show the result.

const SHOWN = 16, ROLLS = 100;

export function SamplingFigure({ t }: { t?: TrackTranslations }) {
  const vis = useVisible<HTMLDivElement>();
  const [lang, setLang] = useState<LlmLang>(usePageModel());
  const loaded = useLlm(lang, vis.on);
  const llm = loaded.model;
  const L = (k: string, en: string) => tx(t, `figGenLlmSample_${k}`, en);
  const [which, setWhich] = useState(0);
  const [s, setS] = useState<Sampling>({ temperature: 1, topK: 200, topP: 1 });
  const [batch, setBatch] = useState(0);
  const context = SAMPLING_CONTEXTS[lang][which];

  const logits = useMemo(() => (llm ? llm.reader().read(llm.encode(context)) : null), [llm, context]);
  const list = useMemo(() => (logits ? choices(logits, s) : []), [logits, s]);
  const counts = useMemo(() => {
    const n = new Map<number, number>();
    if (!batch || !list.length) return n;
    const u = random(batch);
    for (let i = 0; i < ROLLS; i++) { const id = pick(list, u()); n.set(id, (n.get(id) ?? 0) + 1); }
    return n;
  }, [list, batch]);
  const inPlay = list.filter((c) => c.final > 0).length;
  const bits = list.reduce((h, c) => h - (c.final > 0 ? c.final * Math.log2(c.final) : 0), 0);
  const top = list.slice(0, SHOWN);
  const max = Math.max(top[0]?.p ?? 1, ...top.map((c) => c.final));
  const rest = list.slice(SHOWN).reduce((m, c) => m + c.final, 0);
  const set = (k: keyof Sampling) => (v: number) => setS((o) => ({ ...o, [k]: v }));

  return (
    <Figure
      title={L("title", "Three rules for one roll")}
      head={<ModelChoice value={lang} onChange={setLang} t={t} />}
      controls={<>
        <Row>
          <span className="font-mono text-[11px] text-[var(--text-muted)]">{L("after", "after")}</span>
          {SAMPLING_CONTEXTS[lang].map((c, i) => <Btn key={c} active={i === which} onClick={() => setWhich(i)}>{c}</Btn>)}
        </Row>
        <Sliders>
          <Slider label={L("temp", "temperature")} value={s.temperature} min={0} max={2} step={0.05} onChange={set("temperature")} fmt={(v) => v.toFixed(2)} />
          <Slider label="top-k" value={s.topK} min={1} max={200} step={1} onChange={set("topK")} fmt={(v) => `${v}`} />
          <Slider label="top-p" value={s.topP} min={0.05} max={1} step={0.01} onChange={set("topP")} fmt={(v) => v.toFixed(2)} />
        </Sliders>
        <Row>
          <Btn onClick={() => setBatch((b) => b + 1)}>{L("roll", "roll 100 times")}</Btn>
          <Btn onClick={() => setS({ temperature: 1, topK: 200, topP: 1 })}>{L("reset", "no rules")}</Btn>
          <Readout>{L("inPlay", "tokens in the roll")}: {inPlay}</Readout>
          <Readout>{L("entropy", "uncertainty")} {bits.toFixed(2)} bits</Readout>
        </Row>
      </>}
      note={L("note", "Temperature divides the scores before they become probabilities: below 1 the likely tokens get more likely, above 1 the bars even out, at 0 only the first is left. Top-k keeps the k most likely tokens. Top-p keeps the most likely ones until their probabilities add up to p. What is left is divided by its sum, so the solid bars add up to 100%. After a roll, the number on the right is how many times in 100 each token came out.")}
    >
      <div ref={vis.ref} className="p-4">
        <p className="mb-3 text-[14px] text-[var(--text-main)]">{context}<span className="text-[var(--text-muted)]"> …</span></p>
        {llm && (
          <ol className="space-y-1">
            {top.map((c) => (
              <li key={c.id} className="flex items-center gap-2">
                <span className="w-20 sm:w-28 flex-shrink-0 truncate whitespace-pre rounded bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[12px] text-[var(--text-main)]">{shown(llm.tokens[c.id])}</span>
                <span className="relative h-3.5 flex-1 overflow-hidden rounded-sm bg-[var(--surface)]">
                  <span className="absolute inset-y-0 left-0" style={{ width: `${(100 * c.p) / max}%`, background: "#d946ef", opacity: 0.22 }} />
                  <span className="absolute inset-y-0 left-0 transition-[width] duration-150" style={{ width: `${(100 * c.final) / max}%`, background: "#d946ef" }} />
                </span>
                <span className="w-[5.5rem] sm:w-28 flex-shrink-0 text-right font-mono text-[11px] text-[var(--text-muted)]">
                  {pct(c.p)} → <span className="text-[var(--text-main)]">{c.final ? pct(c.final) : "0"}</span>
                </span>
                <span className="w-7 flex-shrink-0 text-right font-mono text-[11px]" style={{ color: "#0ea5e9" }}>{batch ? counts.get(c.id) ?? 0 : ""}</span>
              </li>
            ))}
          </ol>
        )}
        {llm && (
          <p className="mt-2 font-mono text-[11px] text-[var(--text-muted)]">
            {L("others", "the other")} {list.length - SHOWN} {L("othersAfter", "tokens together")}: {pct(rest)}
            {batch > 0 && <> · {L("rolled", "came out")} {[...counts].filter(([id]) => !top.some((c) => c.id === id)).reduce((n, [, k]) => n + k, 0)}×</>}
          </p>
        )}
        <ModelStatus loaded={loaded} t={t} />
      </div>
    </Figure>
  );
}
