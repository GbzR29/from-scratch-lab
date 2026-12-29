"use client";

import { useMemo, useState } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { Btn, Figure, Readout, Row, useVisible } from "@/components/lesson/kit/figure";
import { choices, pick, random, type LlmLang } from "./llm";
import { ModelStatus } from "./parts";
import { ModelChoice, NextBars, START, TokenRun, useLlm, usePageModel } from "./llmParts";

// ── What this figure shows ────────────────────────────────────────────────────
// The one thing a language model does: given a text, it gives a probability to
// every token of its vocabulary as the next one. The reader types, sees the text
// cut into tokens, and grows it one token at a time, by choice or by a roll.

const FIELD = "w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[14px] text-[var(--text-main)] outline-none focus:border-[var(--primary)]";
const TINTS = ["color-mix(in srgb, #d946ef 16%, transparent)", "color-mix(in srgb, #0ea5e9 16%, transparent)"];

export function NextTokenFigure({ t }: { t?: TrackTranslations }) {
  const vis = useVisible<HTMLDivElement>();
  const [lang, setLang] = useState<LlmLang>(usePageModel());
  const loaded = useLlm(lang, vis.on);
  const llm = loaded.model;
  const L = (k: string, en: string) => tx(t, `figGenLlmNext_${k}`, en);
  const [texts, setTexts] = useState<Record<LlmLang, string>>({ pt: `${START.pt} olhou para`, en: `${START.en} looked at` });
  const [rolls, setRolls] = useState(0);
  const text = texts[lang];
  const setText = (v: string) => setTexts((old) => ({ ...old, [lang]: v }));

  const ids = useMemo(() => (llm ? llm.encode(text) : []), [llm, text]);
  const reader = useMemo(() => llm?.reader(), [llm]);
  const list = useMemo(() => (reader && ids.length ? choices(reader.read(ids), { temperature: 1, topK: 1e9, topP: 1 }) : []), [reader, ids]);
  const entropy = useMemo(() => list.reduce((s, c) => s - (c.p > 0 ? c.p * Math.log2(c.p) : 0), 0), [list]);

  const add = (id: number) => llm && setText(llm.decode([...ids, id]));
  const roll = () => {
    if (!llm || !list.length) return;
    add(pick(list, random(rolls)()));
    setRolls((n) => n + 1);
  };
  const back = () => llm && ids.length > 1 && setText(llm.decode(ids.slice(0, -1)));

  return (
    <Figure
      title={L("title", "The next token")}
      head={<ModelChoice value={lang} onChange={setLang} t={t} />}
      controls={<>
        <label className="block">
          <span className="mb-1 block font-mono text-[11px] text-[var(--text-muted)]">{L("text", "text")}</span>
          <input type="text" value={text} maxLength={300} spellCheck={false} onChange={(e) => setText(e.target.value)} className={FIELD} />
        </label>
        <Row>
          <Btn onClick={roll}>{L("roll", "add one by chance")}</Btn>
          <Btn onClick={() => list[0] && add(list[0].id)}>{L("best", "add the most likely")}</Btn>
          <Btn onClick={back}>{L("back", "remove the last token")}</Btn>
          <Readout>{ids.length} {L("tokens", "tokens")} · {[...text].length} {L("chars", "characters")}</Readout>
          {list.length > 0 && <Readout>{L("entropy", "uncertainty")} {entropy.toFixed(1)} bits</Readout>}
        </Row>
      </>}
      note={L("note", "The colours alternate to show where each token begins: the model reads these pieces, never letters. Click a bar to add that token. The uncertainty, in bits, is the entropy of the bars: 0 when the model is sure, about 10 when any of its 1,024 tokens could come next.")}
    >
      <div ref={vis.ref} className="grid gap-4 p-4 md:grid-cols-[1fr_1.1fr]">
        <div>
          <p className="mb-2 font-mono text-[11px] text-[var(--text-muted)]">{L("cut", "what the model reads")}</p>
          <div className="min-h-[5rem] text-[15px] leading-7 text-[var(--text-main)]">
            {llm && <TokenRun llm={llm} ids={ids} tone={(i) => TINTS[i % 2]} />}
          </div>
        </div>
        <div>
          <p className="mb-2 font-mono text-[11px] text-[var(--text-muted)]">{L("bars", "what could come next, and how likely")}</p>
          {llm && list.length > 0 && <NextBars llm={llm} list={list} count={10} onPick={add} t={t} />}
          {llm && list.length === 0 && <p className="text-[13px] text-[var(--text-muted)]">{L("empty", "Type something: the model needs at least one token.")}</p>}
          <ModelStatus loaded={loaded} t={t} />
        </div>
      </div>
    </Figure>
  );
}
