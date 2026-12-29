"use client";

import { useEffect, useMemo, useState } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { Btn, Figure, Readout, Row, Slider, useVisible } from "@/components/lesson/kit/figure";
import { choices, pick, random, type Llm, type LlmLang, type Reader, type Written } from "./llm";
import { ModelStatus } from "./parts";
import { ModelChoice, START, TokenRun, heat, useLlm, usePageModel } from "./llmParts";

// ── What this figure shows ────────────────────────────────────────────────────
// The same model, prompt and seed written at three temperatures, with no other
// rule. At 0 the text is the same at every seed and soon repeats itself; at 1.5
// it falls apart. The words in between are the ones people call "creative".

export const TEMPERATURES = [0, 0.7, 1.5];
const LENGTH = 60;

type Column = { reader: Reader; out: Written[] };

export function TemperatureFigure({ t }: { t?: TrackTranslations }) {
  const vis = useVisible<HTMLDivElement>();
  const [lang, setLang] = useState<LlmLang>(usePageModel());
  const loaded = useLlm(lang, vis.on);
  const llm = loaded.model;
  const L = (k: string, en: string) => tx(t, `figGenLlmTemp_${k}`, en);
  const [seed, setSeed] = useState(1);
  const [cols, setCols] = useState<Written[][]>([[], [], []]);
  const start = useMemo(() => (llm ? llm.encode(START[lang]) : []), [llm, lang]);

  // Written a few tokens per frame, one column after the other
  useEffect(() => {
    if (!llm || !vis.on) return;
    const columns: Column[] = TEMPERATURES.map(() => ({ reader: llm.reader(), out: [] }));
    const rolls = TEMPERATURES.map(() => random(seed));
    let id = requestAnimationFrame(function frame() {
      const t0 = performance.now();
      for (let c = 0; c < columns.length && performance.now() - t0 < 10; c++) {
        const col = columns[c];
        while (col.out.length < LENGTH && performance.now() - t0 < 10) col.out.push(next(llm, col, start, TEMPERATURES[c], rolls[c]()));
      }
      setCols(columns.map((c) => [...c.out]));
      if (columns.some((c) => c.out.length < LENGTH)) id = requestAnimationFrame(frame);
    });
    return () => cancelAnimationFrame(id);
  }, [llm, vis.on, seed, start]);

  const names = [L("cold", "cold"), L("warm", "warm"), L("hot", "hot")];
  return (
    <Figure
      title={L("title", "One seed, three temperatures")}
      head={<ModelChoice value={lang} onChange={setLang} t={t} />}
      controls={<Row>
        <Slider label={L("seed", "seed")} value={seed} min={0} max={999} step={1} onChange={setSeed} fmt={(v) => `${v}`} />
        <Btn onClick={() => setSeed((s) => (s + 1) % 1000)}>{L("next", "next seed")}</Btn>
      </Row>}
      note={L("note", "Each column starts from the same word and uses the same rolls; only the temperature changes. Change the seed: the cold column never changes, because at temperature 0 the most likely token always wins and the roll is ignored.")}
    >
      <div ref={vis.ref} className="grid gap-3 p-4 md:grid-cols-3">
        {TEMPERATURES.map((temp, c) => {
          const out = cols[c], mean = out.length ? out.reduce((s, w) => s - Math.log(w.p), 0) / out.length : 0;
          return (
            <div key={temp} className="min-w-0 rounded-lg border border-[var(--border)] bg-[var(--card)] p-3">
              <Row>
                <span className="font-mono text-[12px] text-[var(--text-main)]">T = {temp}</span>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">{names[c]}</span>
                {out.length > 0 && <Readout>{L("surprise", "surprise")} {mean.toFixed(2)}</Readout>}
              </Row>
              <div className="mt-2 text-[13.5px] leading-6 text-[var(--text-main)]">
                {llm && <TokenRun llm={llm} ids={[...start, ...out.map((w) => w.id)]}
                  tone={(i) => (i < start.length ? undefined : `color-mix(in srgb, ${heat(out[i - start.length].p)} 22%, transparent)`)} />}
              </div>
            </div>
          );
        })}
      </div>
      <ModelStatus loaded={loaded} t={t} />
    </Figure>
  );
}

function next(llm: Llm, col: Column, start: number[], temperature: number, u: number): Written {
  const ids = [...start, ...col.out.map((w) => w.id)];
  const list = choices(col.reader.read(ids), { temperature, topK: llm.vocab, topP: 1 });
  const id = pick(list, u);
  return { id, p: list.find((c) => c.id === id)!.p };
}
