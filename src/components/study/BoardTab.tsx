"use client";

// ── Board ────────────────────────────────────────────────────────────────────
// The sheets of a page. The sheet after the last used one is always there, blank,
// so there is no "add sheet". Drawing itself: SheetEditor.tsx.

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useStudyText } from "@/lib/i18n/study/studyTranslations";
import { withSheet, type Sheet } from "@/lib/study/notebook";
import { SheetEditor } from "./SheetEditor";
import { fileNameOf, useNotePage } from "./useStudy";

const BLANK: Sheet = [];

export function BoardTab({ page, title }: { page: string; title: string }) {
  const text = useStudyText();
  const [{ sheets }, update] = useNotePage(page, title);
  const [index, setIndex] = useState(0);
  const at = Math.min(index, sheets.length);        // another tab may have removed sheets
  return (
    <SheetEditor
      key={at}
      sheet={sheets[at] ?? BLANK}
      onChange={(s) => update((p) => ({ sheets: withSheet(p.sheets, at, s) }))}
      pngName={`${fileNameOf(page)}-${at + 1}.png`}
      pager={
        <div className="st-pager">
          <button type="button" className="st-icon" disabled={at === 0} onClick={() => setIndex(at - 1)} aria-label={text.prevSheet} title={text.prevSheet}><ChevronLeft size={15} /></button>
          <span>{text.sheet.replace("{n}", String(at + 1))}</span>
          <button type="button" className="st-icon" disabled={at >= sheets.length} onClick={() => setIndex(at + 1)} aria-label={text.nextSheet} title={text.nextSheet}><ChevronRight size={15} /></button>
        </div>
      }
    />
  );
}
