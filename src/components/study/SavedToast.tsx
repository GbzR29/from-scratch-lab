"use client";

// ── "Saved in the notebook" ──────────────────────────────────────────────────
// Shown for a few seconds after a bookmark is added, with a way to the list.

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useStudyText } from "@/lib/i18n/study/studyTranslations";
import { SAVED_EVENT } from "./events";

const SHOWN_MS = 5000;

export function SavedToast({ onSee }: { onSee: () => void }) {
  const text = useStudyText();
  const [shown, setShown] = useState(0);           // when it was last asked for; 0 = hidden
  useEffect(() => {
    const show = () => setShown(Date.now());
    window.addEventListener(SAVED_EVENT, show);
    return () => window.removeEventListener(SAVED_EVENT, show);
  }, []);
  useEffect(() => {
    if (!shown) return;
    const id = setTimeout(() => setShown(0), SHOWN_MS);
    return () => clearTimeout(id);
  }, [shown]);

  return (
    <>
      <span className="sr-only" role="status">{shown ? text.savedToast : ""}</span>
      {shown > 0 && createPortal(
        <div className="st-toast st-scope">
          <span aria-hidden="true">{text.savedToast}</span>
          <button type="button" onClick={() => { setShown(0); onSee(); }}>{text.seeSaved}</button>
        </div>,
        document.body,
      )}
    </>
  );
}
