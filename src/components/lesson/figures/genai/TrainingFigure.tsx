"use client";

import { useState } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { Btn, C, Figure, Readout, Row, useVisible } from "@/components/lesson/kit/figure";
import type { LlmLang } from "./llm";
import { ModelStatus } from "./parts";
import { ModelChoice, TokenRun, useLlm, usePageModel } from "./llmParts";

// ── What this figure shows ────────────────────────────────────────────────────
// The real training of the two models (scripts/models/llm_model.py): the loss on
// the books it trains on and on pages it never trains on, every 100 steps, and
// the text the model wrote at five moments, from the same seed.

const W = 640, H = 230, PAD = { l: 40, r: 12, t: 12, b: 28 };

export function TrainingFigure({ t }: { t?: TrackTranslations }) {
  const vis = useVisible<HTMLDivElement>();
  const [lang, setLang] = useState<LlmLang>(usePageModel());
  const loaded = useLlm(lang, vis.on);
  const llm = loaded.model;
  const L = (k: string, en: string) => tx(t, `figGenLlmTrain_${k}`, en);
  const [at, setAt] = useState(4);

  const curve = llm?.curve ?? [], samples = llm?.samples ?? [];
  const last = curve.at(-1)?.[0] ?? 3000;
  const x = (step: number) => PAD.l + ((W - PAD.l - PAD.r) * step) / last;
  const y = (loss: number) => PAD.t + ((H - PAD.t - PAD.b) * (7.2 - loss)) / (7.2 - 2.4);
  const line = (k: 1 | 2) => curve.map((c, i) => `${i ? "L" : "M"}${x(c[0]).toFixed(1)},${y(c[k]).toFixed(1)}`).join("");
  const sample = samples[Math.min(at, samples.length - 1)];

  return (
    <Figure
      title={L("title", "A model learning to write")}
      head={<ModelChoice value={lang} onChange={setLang} t={t} />}
      controls={<>
        <Row>
          <span className="font-mono text-[11px] text-[var(--text-muted)]">{L("step", "step")}</span>
          {samples.map((s, i) => <Btn key={s.step} active={i === at} onClick={() => setAt(i)}>{s.step}</Btn>)}
          {sample && <Readout>{L("loss", "loss")} {sample.loss.toFixed(2)} · {L("perplexity", "perplexity")} {Math.exp(sample.loss).toFixed(0)}</Readout>}
        </Row>
      </>}
      note={L("note", "The pink line is the loss on the 95% of the text the model trains on (averaged, since each step sees only 48 passages); the blue one, on the last 5%, which it never trains on. Both start at about 7, which is ln 1024: a model that knows nothing and gives every token the same chance. When the pink line keeps falling and the blue one stops, the model has started to memorise its training pages instead of learning the language.")}
    >
      <div ref={vis.ref} className="p-4">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={L("chart", "loss during training")}>
          {[3, 4, 5, 6, 7].map((v) => (
            <g key={v}>
              <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} stroke={C.grid} />
              <text x={PAD.l - 6} y={y(v) + 3} textAnchor="end" fontSize="10" fill={C.muted}>{v}</text>
            </g>
          ))}
          {[0, 1000, 2000, 3000].filter((s) => s <= last).map((s) => (
            <text key={s} x={x(s)} y={H - 10} textAnchor="middle" fontSize="10" fill={C.muted}>{s}</text>
          ))}
          <path d={line(1)} fill="none" stroke="#d946ef" strokeWidth={2} />
          <path d={line(2)} fill="none" stroke={C.sky} strokeWidth={2} />
          {samples.map((s, i) => (
            <g key={s.step} className="cursor-pointer" onClick={() => setAt(i)}>
              <circle cx={x(s.step)} cy={y(s.loss)} r={i === at ? 6 : 4} fill={i === at ? C.sky : "var(--card)"} stroke={C.sky} strokeWidth={2} />
            </g>
          ))}
          <text x={W - PAD.r} y={y(7) - 2} textAnchor="end" fontSize="10" fill={C.muted}>ln 1024 ≈ 6.93</text>
          <g fontSize="10.5">
            <rect x={W - 210} y={y(5.6)} width="10" height="3" fill="#d946ef" />
            <text x={W - 195} y={y(5.6) + 4} fill={C.muted}>{L("train", "training pages")}</text>
            <rect x={W - 210} y={y(5.2)} width="10" height="3" fill={C.sky} />
            <text x={W - 195} y={y(5.2) + 4} fill={C.muted}>{L("val", "pages it never trains on")}</text>
          </g>
        </svg>
        <div className="mt-3 min-h-[8rem] rounded-lg border border-[var(--border)] bg-[var(--card)] p-3 text-[14px] leading-6 text-[var(--text-main)]">
          {llm && sample && <TokenRun llm={llm} ids={sample.ids} />}
        </div>
        <ModelStatus loaded={loaded} t={t} />
      </div>
    </Figure>
  );
}
