"use client";

import { useMemo, useState } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { Btn, Figure, Readout, Row, useVisible } from "@/components/lesson/kit/figure";
import { softmax, type LlmLang } from "./llm";
import { SURPRISE_TEXTS } from "./llmTexts";
import { ModelStatus } from "./parts";
import { ModelChoice, TokenRun, heat, pct, shown, useLlm, usePageModel } from "./llmParts";

// ── What this figure shows ────────────────────────────────────────────────────
// The loss the model is trained on, measured on any text the reader types: each
// token gets the probability the model gave it after the tokens before it. The
// mean of −ln p is the loss, and e to that power is the perplexity.

const FIELD = "w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[14px] text-[var(--text-main)] outline-none focus:border-[var(--primary)]";

export function SurpriseFigure({ t }: { t?: TrackTranslations }) {
  const vis = useVisible<HTMLDivElement>();
  const [lang, setLang] = useState<LlmLang>(usePageModel());
  const loaded = useLlm(lang, vis.on);
  const llm = loaded.model;
  const L = (k: string, en: string) => tx(t, `figGenLlmSurp_${k}`, en);
  const [typed, setTyped] = useState<Record<LlmLang, string>>({ pt: SURPRISE_TEXTS.pt[0], en: SURPRISE_TEXTS.en[0] });
  const [picked, setPicked] = useState<number | null>(null);
  const text = typed[lang];
  const names = [L("book", "from the books"), L("shuffled", "same words, shuffled"), L("modern", "modern"), L("other", "the other language")];

  const ids = useMemo(() => (llm ? llm.encode(text).slice(0, 120) : []), [llm, text]);
  const probs = useMemo(() => {
    if (!llm) return [];
    const r = llm.reader(), out = [NaN];
    for (let i = 1; i < ids.length; i++) out.push(softmax(r.read(ids.slice(0, i)))[ids[i]]);
    return out;
  }, [llm, ids]);
  const mean = probs.length > 1 ? probs.slice(1).reduce((s, p) => s - Math.log(p), 0) / (probs.length - 1) : 0;

  return (
    <Figure
      title={L("title", "How surprised is the model?")}
      head={<ModelChoice value={lang} onChange={(v) => { setLang(v); setPicked(null); }} t={t} />}
      controls={<>
        <input type="text" value={text} maxLength={400} spellCheck={false} aria-label={L("text", "text")}
          onChange={(e) => { setTyped((o) => ({ ...o, [lang]: e.target.value })); setPicked(null); }} className={FIELD} />
        <Row>
          {SURPRISE_TEXTS[lang].map((s, i) => <Btn key={s} active={s === text} onClick={() => { setTyped((o) => ({ ...o, [lang]: s })); setPicked(null); }}>{names[i]}</Btn>)}
        </Row>
        <Row>
          <Readout>{L("loss", "mean surprise")} {mean.toFixed(2)}</Readout>
          <Readout>{L("perplexity", "perplexity")} {Math.exp(mean).toFixed(1)}</Readout>
          {llm && picked !== null && picked > 0 && (
            <Readout>{shown(llm.tokens[ids[picked]])}: p = {pct(probs[picked])} · −ln p = {(-Math.log(probs[picked])).toFixed(2)}</Readout>
          )}
        </Row>
      </>}
      note={L("note", "Each token is coloured by the probability the model gave it after reading the ones before: green when it expected it, red when it did not. The first token has nothing before it and is left grey. Click a token to see its numbers. A perplexity of 13 means the model was, on average, as unsure as if it were choosing among 13 equally likely tokens.")}
    >
      <div ref={vis.ref} className="min-h-[6rem] p-4 text-[16px] leading-8 text-[var(--text-main)]">
        {llm && <TokenRun llm={llm} ids={ids} picked={picked} onPick={setPicked}
          tone={(i) => (i === 0 ? "color-mix(in srgb, var(--text-muted) 18%, transparent)" : `color-mix(in srgb, ${heat(probs[i])} 30%, transparent)`)} />}
        <ModelStatus loaded={loaded} t={t} />
      </div>
    </Figure>
  );
}
