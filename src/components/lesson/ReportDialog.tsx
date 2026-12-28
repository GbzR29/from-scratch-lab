"use client";

// ── Report an error: the window ───────────────────────────────────────────────
// Page and address go along by themselves; the reader picks the section and
// writes. If sending fails, nothing written is lost, and the same text can be
// opened on GitHub instead.

import { useEffect, useId, useRef, useState } from "react";
import { X } from "lucide-react";
import { LINKS } from "@/components/nav/links";
import { changedSettings } from "@/components/lesson/kit/liveSettings";
import { MAX_TEXT, newIssueHref, pagePath, type Report, type ReportPage } from "@/lib/report/issue";
import { toIssue } from "@/lib/report/write";

const TEXT = {
  en: {
    head: "Report an error", close: "Close", where: "Where", whole: "the whole page, or not sure",
    wrong: "What is wrong?", wrongHint: "A wrong formula, a figure that does not respond, a confusing sentence…",
    right: "What should it be?", optional: "optional",
    browser: "Include my browser and system (helps with figures)",
    settings: "Include the figure's current settings (helps to repeat the problem)",
    notice: "The text may become public on the project's GitHub: do not write personal data.",
    send: "Send", sending: "Sending…",
    thanks: "Thank you! The report was sent.", again: "Report something else",
    failed: "It could not be sent now. Your text is still here: try again,",
    limit: "Too many reports in a short time. Your text is still here: try again in a few minutes,",
    github: "open it on GitHub", or: "or", contact: "contact the author",
  },
  pt: {
    head: "Reportar um erro", close: "Fechar", where: "Onde", whole: "a página toda, ou não sei",
    wrong: "O que está errado?", wrongHint: "Uma fórmula errada, uma figura que não responde, uma frase confusa…",
    right: "Como deveria ser?", optional: "opcional",
    browser: "Incluir meu navegador e sistema (ajuda com figuras)",
    settings: "Incluir os ajustes atuais da figura (ajuda a repetir o problema)",
    notice: "O texto pode ficar público no GitHub do projeto: não escreva dados pessoais.",
    send: "Enviar", sending: "Enviando…",
    thanks: "Obrigado! O relato foi enviado.", again: "Reportar outra coisa",
    failed: "Não foi possível enviar agora. Seu texto continua aqui: tente de novo,",
    limit: "Muitos relatos em pouco tempo. Seu texto continua aqui: tente de novo em alguns minutos,",
    github: "abra no GitHub", or: "ou", contact: "fale com o autor",
  },
};

type State = "writing" | "sending" | "sent" | "failed" | "limit";
const FIELD = "w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-[15px] text-[var(--text-main)] placeholder:text-[var(--text-muted)] placeholder:opacity-70 focus:outline-2 focus:outline-[var(--primary)]";
const LINK = "text-[var(--primary)] underline underline-offset-4";

export default function ReportDialog({ page, opened }: { page: ReportPage; opened: number }) {
  const w = TEXT[page.lang];
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [sections, setSections] = useState<{ id: string; text: string }[]>([]);
  const [section, setSection] = useState("");
  const [wrong, setWrong] = useState("");
  const [right, setRight] = useState("");
  const [browser, setBrowser] = useState(true);
  // What the reader changed in the figures of this page, as it was when the window opened
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [withSettings, setWithSettings] = useState(true);
  const [trap, setTrap] = useState("");
  const [state, setState] = useState<State>("writing");

  // Each opening starts from the section being read, with the page's current headings
  const now = useRef(page); now.current = page;
  useEffect(() => {
    const heads = Array.from(document.querySelectorAll<HTMLElement>(".lesson-body article :is(h2, h3)[id]"));
    setSections(heads.map((h) => ({ id: h.id, text: h.textContent ?? "" })));
    setSection(now.current.section?.id ?? "");
    setSettings(changedSettings(window.location.search));
    setState((s) => (s === "sent" ? "writing" : s));
    if (!dialog.current?.open) dialog.current?.showModal();
  }, [opened]);

  const report = (): Report => ({
    place: page.place, title: page.title, lang: page.lang,
    path: pagePath(window.location.href, section, withSettings ? settings : {}),
    section: sections.find((s) => s.id === section)?.text ?? "",
    wrong, right, trap, browser: browser ? navigator.userAgent : "",
  });

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state === "sending") return;
    setState("sending");
    try {
      const res = await fetch("/api/report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(report()) });
      if (!res.ok) { setState(res.status === 429 ? "limit" : "failed"); return; }
      setWrong(""); setRight("");
      setState("sent");
    } catch {
      setState("failed");
    }
  };

  const openOnGitHub = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const { title, body } = toIssue(report());
    e.currentTarget.href = newIssueHref(title, body);
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby={`${id}-head`}
      // Keys typed here are not the lesson's shortcuts
      onKeyDown={(e) => e.stopPropagation()}
      // data-scroll-lock: the page behind stays still while it is open (globals.css)
      data-scroll-lock=""
      className="m-auto w-[min(560px,calc(100vw-24px))] max-h-[calc(100dvh-24px)] overflow-y-auto overscroll-contain rounded-xl border border-[var(--border)] bg-[var(--card)] p-0 font-sans text-[14px] text-[var(--text-main)] shadow-2xl backdrop:bg-black/60"
    >
      <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] px-5 py-4">
        <div>
          <h2 id={`${id}-head`} className="font-display text-[1.4rem] leading-tight">{w.head}</h2>
          <p className="mt-1 text-[13px] text-[var(--text-muted)]">{page.title}</p>
        </div>
        <button type="button" onClick={() => dialog.current?.close()} aria-label={w.close} className="-mr-2 -mt-1 p-2 text-[var(--text-muted)] hover:text-[var(--primary)]"><X size={18} /></button>
      </div>

      {state === "sent" ? (
        <div className="space-y-4 px-5 py-8 text-center" role="status">
          <p className="text-[16px]">{w.thanks}</p>
          <button type="button" onClick={() => setState("writing")} className={`text-[13px] ${LINK}`}>{w.again}</button>
        </div>
      ) : (
        <form onSubmit={send} className="space-y-4 px-5 py-5">
          {sections.length > 0 && (
            <label className="block space-y-1.5">
              <span>{w.where}</span>
              <select value={section} onChange={(e) => setSection(e.target.value)} className={FIELD}>
                <option value="">{w.whole}</option>
                {sections.map((s) => <option key={s.id} value={s.id}>{s.text}</option>)}
              </select>
            </label>
          )}
          <label className="block space-y-1.5">
            <span>{w.wrong}</span>
            <textarea required minLength={5} maxLength={MAX_TEXT} rows={5} value={wrong} onChange={(e) => setWrong(e.target.value)} placeholder={w.wrongHint} className={FIELD} />
          </label>
          <label className="block space-y-1.5">
            <span>{w.right} <span className="text-[var(--text-muted)]">({w.optional})</span></span>
            <textarea maxLength={MAX_TEXT} rows={2} value={right} onChange={(e) => setRight(e.target.value)} className={FIELD} />
          </label>
          <input type="text" name="leave-empty" tabIndex={-1} autoComplete="off" aria-hidden="true" value={trap} onChange={(e) => setTrap(e.target.value)} className="absolute h-px w-px opacity-0 pointer-events-none" />
          <label className="flex items-center gap-2 text-[13px]">
            <input type="checkbox" checked={browser} onChange={(e) => setBrowser(e.target.checked)} className="accent-[var(--primary)]" />
            {w.browser}
          </label>
          {Object.keys(settings).length > 0 && (
            <label className="flex items-center gap-2 text-[13px]">
              <input type="checkbox" checked={withSettings} onChange={(e) => setWithSettings(e.target.checked)} className="accent-[var(--primary)]" />
              {w.settings}
            </label>
          )}

          {(state === "failed" || state === "limit") && (
            <p role="alert" className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[13px] leading-relaxed">
              {w[state]}{" "}
              <a href={newIssueHref(`${page.place}: `, "")} onClick={openOnGitHub} target="_blank" rel="noopener noreferrer" className={LINK}>{w.github}</a>
              {" "}{w.or}{" "}
              <a href={LINKS.contact[page.lang]} target="_blank" rel="noopener noreferrer" className={LINK}>{w.contact}</a>.
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex-1 basis-60 text-[12.5px] leading-relaxed text-[var(--text-muted)]">{w.notice}</p>
            <button type="submit" disabled={state === "sending"} className="rounded-md bg-[var(--primary)] px-5 py-2 text-[14px] font-semibold text-[var(--text-inverse)] hover:brightness-105 disabled:opacity-60">
              {state === "sending" ? w.sending : w.send}
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
