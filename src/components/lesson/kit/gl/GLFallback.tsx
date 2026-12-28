"use client";

// ── What a WebGL figure shows when it cannot draw ─────────────────────────────
// Three cases: the browser has no WebGL2 (off, blocked or a driver problem), it
// took the context away, or building the scene failed. All offer another try on
// a fresh canvas. When the wrapper carries data-off, figure.css also hides the figure's
// controls when there is no other drawing for them to change.

import { useLanguage } from "@/components/providers/LanguageProvider";

type Kind = "unsupported" | "lost" | "error";
type Text = Record<Kind | "help" | "retry", string>;

// Texts live here, like FigureShell's: figures need not pass their text down
const TEXT: { en: Text; pt: Text } = {
  en: {
    unsupported: "This drawing needs WebGL2, and the browser did not provide it.",
    help: "Check that hardware acceleration is on in the browser's settings, or try another browser. The rest of the lesson works without it.",
    lost: "The browser paused this figure (WebGL context lost).",
    error: "This drawing could not be made.",
    retry: "Try again",
  },
  pt: {
    unsupported: "Este desenho precisa do WebGL2, e o navegador não o forneceu.",
    help: "Veja se a aceleração de hardware está ligada nas configurações do navegador, ou tente outro navegador. O resto da aula funciona sem ele.",
    lost: "O navegador pausou esta figura (o contexto WebGL foi perdido).",
    error: "Não foi possível fazer este desenho.",
    retry: "Tentar de novo",
  },
};

/** The fallback texts in the reader's language (English where there is no translation). */
export function useGLText(): Text {
  const { language } = useLanguage();
  return language === "pt" ? TEXT.pt : TEXT.en;
}

export function GLFallback({ kind, detail, onRetry }: { kind: Kind; detail?: string; onRetry?: () => void }) {
  const text = useGLText();
  return (
    <div
      role="status"
      className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 overflow-auto p-4 text-center text-[12px] leading-relaxed text-[var(--text-muted)] bg-[var(--code-bg)] rounded"
    >
      <p className="text-[var(--text-main)]">{text[kind]}</p>
      {kind === "unsupported" && <p className="max-w-[46ch]">{text.help}</p>}
      {detail && <p className="max-w-full font-mono text-[10.5px] break-words">{detail}</p>}
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="px-2.5 py-1 text-[11px] font-semibold rounded-lg border border-[var(--border)] hover:text-[var(--primary)] hover:border-[var(--primary)]/40 transition-all"
        >
          {text.retry}
        </button>
      )}
    </div>
  );
}
