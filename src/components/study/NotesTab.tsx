"use client";

// ── Notes: plain text, saved on every keystroke ──────────────────────────────

import { useRef } from "react";
import { useStudyText } from "@/lib/i18n/study/studyTranslations";
import { readingHeadingId } from "@/components/lesson/headingId";
import { download, fileNameOf, useNotePage } from "./useStudy";

export function NotesTab({ page, title }: { page: string; title: string }) {
  const text = useStudyText();
  const [{ note }, update] = useNotePage(page, title);
  const area = useRef<HTMLTextAreaElement>(null);
  const words = note.trim() ? note.trim().split(/\s+/).length : 0;

  /** Puts the section's title and link where the cursor is. */
  const addSection = () => {
    const el = area.current;
    if (!el) return;
    const id = readingHeadingId();
    const name = (id && document.getElementById(id)?.textContent) || title;
    const link = window.location.origin + window.location.pathname + (id ? `#${id}` : "");
    const before = note.slice(0, el.selectionStart), after = note.slice(el.selectionEnd);
    const gap = !before || before.endsWith("\n\n") ? "" : before.endsWith("\n") ? "\n" : "\n\n";
    const added = `${gap}§ ${name}\n${link}\n`;
    update(() => ({ note: before + added + after }));
    const at = before.length + added.length;
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(at, at); });
  };

  return (
    <div className="st-notes">
      <div className="st-row">
        <label htmlFor="study-note">{page === "/" ? text.general : text.noteLabel}</label>
        <span className="st-dim">{words === 1 ? text.word : text.words.replace("{n}", String(words))}</span>
      </div>
      <textarea
        id="study-note"
        ref={area}
        value={note}
        placeholder={text.notePlaceholder}
        onChange={(e) => { const v = e.target.value; update(() => ({ note: v })); }}
      />
      <div className="st-row">
        {page !== "/" && <button type="button" className="st-btn" onClick={addSection}>§ {text.addSection}</button>}
        <button
          type="button"
          className="st-link"
          disabled={!note.trim()}
          onClick={() => download(`${fileNameOf(page)}.md`, new Blob([`# ${title}\n\n${note}\n`], { type: "text/markdown" }))}
        >
          {text.download}
        </button>
      </div>
      <p className="st-dim">{text.kept}</p>
    </div>
  );
}
