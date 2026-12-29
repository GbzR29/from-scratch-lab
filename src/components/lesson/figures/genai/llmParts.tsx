"use client";

// Shared pieces of the language-model figures: which model to load, a text
// drawn as its tokens, and the bars of the next token's probabilities.

import type { ReactNode } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { useUrlLang } from "@/lib/i18n/useUrlLang";
import { Choice } from "@/components/lesson/kit/figure";
import { readLlm, type Choice as Next, type Llm, type LlmLang } from "./llm";
import { useModel } from "./parts";

export const llmUrl = (lang: LlmLang) => `/models/llm-${lang}.bin`;

/** The model of the page's language at first: Machado de Assis in Portuguese, Sherlock Holmes in English. */
export function usePageModel(): LlmLang {
  return useUrlLang() === "pt" ? "pt" : "en";
}

export function useLlm(lang: LlmLang, near: boolean) {
  return useModel<Llm>(llmUrl(lang), readLlm, near);
}

export { START } from "./llmTexts";

/** Buttons that switch between the two models. */
export function ModelChoice({ value, onChange, t }: { value: LlmLang; onChange: (v: LlmLang) => void; t?: TrackTranslations }) {
  return <Choice value={value} onChange={onChange} options={[
    ["pt", tx(t, "figGenLlm_machado", "Machado de Assis")],
    ["en", tx(t, "figGenLlm_sherlock", "Sherlock Holmes")],
  ]} />;
}

/** A token as it can be seen: spaces as a dot, a new line as ↵. */
export const shown = (token: string) => token.replace(/\n/g, "↵").replace(/ /g, "·");

/** A token's colour by its probability: dark red when it was a surprise, green when it was expected. */
export function heat(p: number): string {
  const x = Math.max(0, Math.min(1, (Math.log10(Math.max(p, 1e-4)) + 3) / 3));   // 0.001 … 1
  return `hsl(${Math.round(x * 130)} 75% 45%)`;
}

/** A text as tokens: one span per token, a line break after each new line. */
export function TokenRun({ llm, ids, from = 0, tone, picked, onPick, mark, underline }: {
  llm: Llm; ids: number[]; from?: number;
  /** Background of each token (by its index in ids), if any. */
  tone?: (i: number) => string | undefined;
  picked?: number | null;
  onPick?: (i: number) => void;
  /** Extra content inside a token (by index), e.g. a number. */
  mark?: (i: number) => ReactNode;
  underline?: (i: number) => boolean;
}) {
  return (
    <>
      {ids.map((id, i) => {
        const text = llm.tokens[id] ?? "";
        const nl = text.includes("\n");
        const bg = tone?.(i);
        const cls = `whitespace-pre-wrap break-words rounded-[3px] ${onPick && i >= from ? "cursor-pointer hover:outline hover:outline-1 hover:outline-[var(--primary)]" : ""} ${picked === i ? "outline outline-2 outline-[var(--primary)]" : ""} ${underline?.(i) ? "underline decoration-2 underline-offset-4" : ""}`;
        return (
          <span key={i}>
            <span className={cls} style={bg ? { background: bg } : undefined}
              onClick={onPick && i >= from ? () => onPick(i) : undefined}>
              {nl ? "↵" : text}{mark?.(i)}
            </span>
            {nl && <br />}
          </span>
        );
      })}
    </>
  );
}

/** Bars of the most likely next tokens: the plain probability faint, the one left after the rules solid. */
export function NextBars({ llm, list, count = 10, onPick, showFinal = false, t }: {
  llm: Llm; list: Next[]; count?: number; onPick?: (id: number) => void; showFinal?: boolean; t?: TrackTranslations;
}) {
  const top = list.slice(0, count);
  const max = Math.max(top[0]?.p ?? 1, showFinal ? Math.max(...top.map((c) => c.final)) : 0);
  return (
    <ol className="space-y-1" aria-label={tx(t, "figGenLlm_barsLabel", "most likely next tokens")}>
      {top.map((c) => (
        <li key={c.id}>
          <button type="button" disabled={!onPick} onClick={onPick ? () => onPick(c.id) : undefined}
            className={`group flex w-full items-center gap-2 text-left ${onPick ? "cursor-pointer" : "cursor-default"}`}>
            <span className="w-20 sm:w-24 flex-shrink-0 truncate whitespace-pre rounded bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[12px] text-[var(--text-main)] group-hover:text-[var(--primary)]">{shown(llm.tokens[c.id])}</span>
            <span className="relative h-3.5 flex-1 overflow-hidden rounded-sm bg-[var(--surface)]">
              <span className="absolute inset-y-0 left-0 rounded-sm" style={{ width: `${(100 * c.p) / max}%`, background: "#d946ef", opacity: showFinal ? 0.25 : 0.85 }} />
              {showFinal && <span className="absolute inset-y-0 left-0 rounded-sm" style={{ width: `${(100 * c.final) / max}%`, background: "#d946ef" }} />}
            </span>
            <span className="w-24 flex-shrink-0 text-right font-mono text-[11px] text-[var(--text-muted)]">
              {pct(c.p)}{showFinal && <> → <span className="text-[var(--text-main)]">{c.final ? pct(c.final) : "0"}</span></>}
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}

export const pct = (p: number) => (p >= 0.1 ? `${(100 * p).toFixed(0)}%` : p >= 0.001 ? `${(100 * p).toFixed(1)}%` : "<0.1%");
