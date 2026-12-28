"use client";

// ── Notebook button ──────────────────────────────────────────────────────────
// Lives in the top bar of every page that has one. Opens the panel (downloaded on
// the first opening), shows the timer while it is in use and ends the countdown,
// panel open or not. Styles: src/styles/study.css.

import "@/styles/study.css";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { NotebookPen } from "lucide-react";
import { useStudyText } from "@/lib/i18n/study/studyTranslations";
import { pageOf } from "@/lib/study/notebook";
import { elapsed, isOver, lengthOf, readout, settle } from "@/lib/study/timer";
import { readTimer, saveTimer, useTimer } from "./useStudy";

const StudyPanel = lazy(() => import("./StudyPanel"));

// Kept outside the component, so the panel stays open when another page mounts its own bar
let wasOpen = false;

export function StudyButton({ title }: { title: string }) {
  const text = useStudyText();
  const page = pageOf(usePathname());
  const { timer, now, running } = useTimer();
  const button = useRef<HTMLButtonElement>(null);

  const [open, setOpenState] = useState(false);
  const setOpen = useCallback((on: boolean) => { wasOpen = on; setOpenState(on); }, []);
  useEffect(() => { if (wasOpen) setOpenState(true); }, []);
  const close = useCallback(() => { setOpen(false); button.current?.focus(); }, [setOpen]);

  // One timeout for the whole wait: browsers slow repeated timers down in background tabs
  useEffect(() => {
    const length = lengthOf(timer);
    if (!running || length === null) return;
    const id = setTimeout(() => {
      const t = readTimer(), at = Date.now(), done = settle(t, at);
      if (done === t) return;                      // another tab got here first
      const { start, base } = t.clocks[t.mode];
      const late = at - (start! + length - base);
      saveTimer(done);
      if (t.sound && late < 90_000) {              // not for one that ended while the site was closed
        import("@/components/lesson/kit/practice/sounds").then(({ chime }) => { chime(); chime(0.5); }).catch(() => {});
      }
    }, length - elapsed(timer, Date.now()) + 20);
    return () => clearTimeout(id);
  }, [timer, running]);

  const over = now > 0 && !running && isOver(timer, now);
  const inUse = now > 0 && (running || elapsed(timer, now) > 0);

  return (
    <>
      <button
        ref={button}
        type="button"
        className="st-open"
        data-running={running || undefined}
        data-over={over || undefined}
        aria-expanded={open}
        aria-label={open ? text.close : text.open}
        title={open ? text.close : text.open}
        onClick={() => (open ? close() : setOpen(true))}
      >
        <NotebookPen size={15} aria-hidden="true" />
        {inUse ? <span className="st-open-time">{readout(timer, now)}</span> : <span className="st-open-label">{text.button}</span>}
      </button>
      <span className="sr-only" role="status">{over ? (timer.mode === "focus" ? text.focusOver : text.breakOver) : ""}</span>
      {open && createPortal(
        <Suspense fallback={null}><StudyPanel page={page} title={title} onClose={close} /></Suspense>,
        document.body,
      )}
    </>
  );
}
