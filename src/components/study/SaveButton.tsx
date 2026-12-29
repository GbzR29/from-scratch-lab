"use client";

// ── Bookmark button ──────────────────────────────────────────────────────────
// Saves a track or a lesson in the notebook ("Saved" tab). `label` shows the word
// beside the icon. The confirmation is shown by StudyButton, which every bar has.

import "@/styles/study.css";
import { Bookmark } from "lucide-react";
import { useStudyText } from "@/lib/i18n/study/studyTranslations";
import { isSaved } from "@/lib/study/saved";
import { SAVED_EVENT, send } from "./events";
import { useSaved } from "./useStudy";

export function SaveButton({ page, title, label = false }: { page: string; title: string; label?: boolean }) {
  const text = useStudyText();
  const [saved, toggle] = useSaved();
  const on = isSaved(saved, page);
  const name = (on ? text.unsave : text.save).replace("{title}", title);
  return (
    <button
      type="button"
      className="st-save st-scope"
      data-label={label || undefined}
      aria-pressed={on}
      aria-label={text.save.replace("{title}", title)}
      title={name}
      onClick={() => { toggle(page, title); if (!on) send(SAVED_EVENT); }}
    >
      <Bookmark size={label ? 15 : 17} fill={on ? "currentColor" : "none"} aria-hidden="true" />
      {label && <span>{on ? text.savedShort : text.saveShort}</span>}
    </button>
  );
}
