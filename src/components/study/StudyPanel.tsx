"use client";

// ── Notebook panel ───────────────────────────────────────────────────────────
// Notes, board and timer beside the lesson, which stays readable and usable: on wide
// screens the page makes room (html[data-study], study.css), on narrower ones the
// panel covers part of it, and on phones it is a sheet over the lower part.

import { useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2, X } from "lucide-react";
import { useStudyText } from "@/lib/i18n/study/studyTranslations";
import { useSaveFailed } from "@/lib/study/store";
import { NotesTab } from "./NotesTab";
import { BoardTab } from "./BoardTab";
import { TimeTab } from "./TimeTab";
import { AllNotesTab } from "./AllNotesTab";

const TABS = ["notes", "board", "time", "all"] as const;
type Tab = (typeof TABS)[number];
let lastTab: Tab = "notes";

export default function StudyPanel({ page, title, onClose }: { page: string; title: string; onClose: () => void }) {
  const text = useStudyText();
  const failed = useSaveFailed();
  const [tab, setTabState] = useState<Tab>(lastTab);
  const setTab = (next: Tab) => { lastTab = next; setTabState(next); };
  const [large, setLarge] = useState(false);
  const root = useRef<HTMLElement>(null);

  useEffect(() => { root.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    const html = document.documentElement;
    html.dataset.study = large ? "large" : "side";
    return () => { delete html.dataset.study; };
  }, [large]);

  const names: Record<Tab, string> = { notes: text.tabNotes, board: text.tabBoard, time: text.tabTime, all: text.tabAll };

  return (
    <aside
      ref={root}
      className="st"
      data-study
      data-large={large || undefined}
      aria-label={text.title}
      tabIndex={-1}
      onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } }}
    >
      <header className="st-head">
        <div>
          <h2>{text.title}</h2>
          <p>{title}</p>
        </div>
        <button type="button" className="st-icon st-enlarge" onClick={() => setLarge(!large)} aria-label={large ? text.smaller : text.larger} title={large ? text.smaller : text.larger}>
          {large ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
        </button>
        <button type="button" className="st-icon" onClick={onClose} aria-label={text.close} title={text.close}><X size={16} /></button>
      </header>

      <div className="st-tabs" role="group" aria-label={text.title}>
        {TABS.map((id) => (
          <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}>{names[id]}</button>
        ))}
      </div>

      {failed && <p className="st-warn" role="alert">{text.saveFailed}</p>}

      <div className="st-body">
        {tab === "notes" && <NotesTab key={page} page={page} title={title} />}
        {tab === "board" && <BoardTab key={page} page={page} title={title} />}
        {tab === "time" && <TimeTab />}
        {tab === "all" && <AllNotesTab current={page} />}
      </div>
    </aside>
  );
}
