"use client";

// ── Notebook panel ───────────────────────────────────────────────────────────
// Notes, board, timer and saved tracks beside the page, which stays readable and usable:
// on wide screens the lesson makes room (html[data-study], study.css), on narrower ones
// the panel covers part of it, and on phones it is a sheet over the lower part. Its edge
// can be dragged, up to filling the screen; when wide it shows notes and board together.

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Maximize2, Minimize2, X } from "lucide-react";
import { useStudyText } from "@/lib/i18n/study/studyTranslations";
import { useSaveFailed } from "@/lib/study/store";
import { clampHeight, clampSplit, clampWidth, DEFAULT_SIZE, snapsToFull } from "@/lib/study/panel";
import { DragHandle } from "./DragHandle";
import { usePanelSize } from "./usePanelSize";
import { NotesTab } from "./NotesTab";
import { BoardTab } from "./BoardTab";
import { TimeTab } from "./TimeTab";
import { SavedTab } from "./SavedTab";
import { AllNotesTab } from "./AllNotesTab";

export type Tab = "both" | "notes" | "board" | "time" | "saved" | "all";
const TABS: Tab[] = ["both", "notes", "board", "time", "saved", "all"];
let lastTab: Tab | null = null;

export default function StudyPanel({ page, title, asked, onClose }: {
  page: string;
  title: string;
  /** A tab asked for from outside; a new object asks again. */
  asked: { tab: Tab } | null;
  onClose: () => void;
}) {
  const text = useStudyText();
  const failed = useSaveFailed();
  const [picked, setPicked] = useState<Tab>(asked?.tab ?? lastTab ?? (page === "/" ? "saved" : "notes"));
  const setTab = (next: Tab) => { lastTab = next; setPicked(next); };
  useEffect(() => { if (asked) setPicked(asked.tab); }, [asked]);

  const [full, setFull] = useState(false);
  const [snapping, setSnapping] = useState(false);  // dragged far enough to fill the screen on release
  const size = usePanelSize(full);
  const tab = picked === "both" && !size.wide ? "notes" : picked;
  const covers = full || snapping;
  const root = useRef<HTMLElement>(null);
  const work = useRef<HTMLDivElement>(null);

  useEffect(() => { root.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    const html = document.documentElement;
    html.dataset.study = full ? "full" : "side";
    html.style.setProperty("--st-room", `${size.room}px`);
    return () => { delete html.dataset.study; html.style.removeProperty("--st-room"); };
  }, [full, size.room]);

  // Filling the screen, nothing behind it can be reached with the keyboard
  useEffect(() => {
    if (!full) return;
    const behind = [...document.body.children].filter((el): el is HTMLElement => el instanceof HTMLElement && el !== root.current && !el.inert);
    behind.forEach((el) => { el.inert = true; });
    return () => behind.forEach((el) => { el.inert = false; });
  }, [full]);

  // ── Size ───────────────────────────────────────────────────────────────────

  const dragEdge = (at: number, end: boolean) => {
    const toFull = snapsToFull(at);
    setSnapping(toFull && !end);
    if (end && toFull) { size.drag(null); setFull(true); return; }
    const next = size.phone ? { h: clampHeight(1 - at / size.windowH) } : { w: clampWidth(size.windowW - at, size.windowW) };
    if (end) size.save(next); else size.drag(next);
  };
  const stepEdge = (dir: number) =>
    size.save(size.phone ? { h: clampHeight(size.h - dir * 0.05) } : { w: clampWidth(size.w - dir * 40, size.windowW) });
  const dragSplit = (at: number, end: boolean) => {
    const r = work.current!.getBoundingClientRect();
    const next = { split: clampSplit((at - r.left) / r.width) };
    if (end) size.save(next); else size.drag(next);
  };

  const names: Record<Tab, string> = {
    both: text.tabBoth, notes: text.tabNotes, board: text.tabBoard, time: text.tabTime, saved: text.tabSaved, all: text.tabAll,
  };
  const notes = tab === "notes" || tab === "both", board = tab === "board" || tab === "both";
  const leave = () => setFull(false);              // a link was followed: the page has to show

  return (
    <aside
      ref={root}
      className="st st-scope"
      data-study
      data-full={covers || undefined}
      role={full ? "dialog" : undefined}
      aria-modal={full || undefined}
      aria-label={text.title}
      tabIndex={-1}
      style={{ "--st-w": `${size.w}px`, "--st-h": `${size.h * 100}dvh` } as CSSProperties}
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        e.stopPropagation();
        if (full) setFull(false); else onClose();
      }}
    >
      {!full && (
        <DragHandle
          key={size.phone ? "y" : "x"}
          axis={size.phone ? "y" : "x"}
          className="st-edge"
          label={text.resize}
          hint={text.resizeHint}
          percent={size.phone ? size.h * 100 : (size.w / size.windowW) * 100}
          onDrag={dragEdge}
          onStep={stepEdge}
          onReset={() => size.save({ w: DEFAULT_SIZE.w, h: DEFAULT_SIZE.h })}
        />
      )}

      <div className="st-top">
        <header className="st-head">
          <h2>{text.title}</h2>
          <p>{title}</p>
        </header>
        <div className="st-tabs" role="group" aria-label={text.title}>
          {TABS.filter((id) => id !== "both" || size.wide).map((id) => (
            <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)}>{names[id]}</button>
          ))}
        </div>
        <div className="st-window">
          <button type="button" className="st-icon" onClick={() => setFull(!full)} aria-label={full ? text.smaller : text.larger} title={full ? text.smaller : text.larger}>
            {full ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
          <button type="button" className="st-icon" onClick={onClose} aria-label={text.close} title={text.close}><X size={17} /></button>
        </div>
      </div>

      {failed && <p className="st-warn" role="alert">{text.saveFailed}</p>}

      <div className="st-body">
        {(notes || board) && (
          <div ref={work} className="st-work" style={{ "--st-split": `${size.split * 100}%` } as CSSProperties} data-both={tab === "both" || undefined}>
            {notes && <NotesTab key={`notes ${page}`} page={page} title={title} />}
            {tab === "both" && (
              <DragHandle
                key="split"
                axis="x"
                className="st-split"
                label={text.split}
                hint={text.resizeHint}
                percent={size.split * 100}
                onDrag={dragSplit}
                onStep={(dir) => size.save({ split: clampSplit(size.split + dir * 0.03) })}
                onReset={() => size.save({ split: DEFAULT_SIZE.split })}
              />
            )}
            {board && <BoardTab key={`board ${page}`} page={page} title={title} />}
          </div>
        )}
        {tab === "time" && <TimeTab />}
        {tab === "saved" && <SavedTab current={page} onLeave={leave} />}
        {tab === "all" && <AllNotesTab current={page} onLeave={leave} />}
      </div>
    </aside>
  );
}
