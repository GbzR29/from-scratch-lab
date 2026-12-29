// src/lib/tracks/progress.ts
// Reading progress, kept in this browser only:
//   lesson:<trackId>:progress   the chapters opened in a track (JSON array of ids): "started"
//   lesson:<trackId>:done       the chapters finished: read to the end, or marked by hand
//   lesson:last                 the last chapter opened anywhere, and the section being read in it
// Counts and progress bars use the finished list; opening a lesson only starts it.
"use client";

import { useCallback, useEffect, useState } from "react";
import { chapterHref, type UrlLang } from "@/lib/tracks/urls";

const progressKey = (trackId: string) => `lesson:${trackId}:progress`;
const doneKey = (trackId: string) => `lesson:${trackId}:done`;
const LAST_KEY = "lesson:last";

export interface LastLesson {
  /** Route segment of the track (/<track>). */
  track: string;
  chapter: string;
  /** Chapter title in the language it was read in, and its 1-based number. */
  title?: string;
  number?: number;
  /** Heading id of the section being read (the same in every language); "" = before the first one. */
  section?: string;
  /** That section's title, in the language it was read in. */
  sectionTitle?: string;
}

function readSet(key: string): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const stored = localStorage.getItem(key);
    return stored ? new Set<string>(JSON.parse(stored)) : new Set();
  } catch {
    return new Set();
  }
}

function writeSet(key: string, ids: Set<string>) {
  try { localStorage.setItem(key, JSON.stringify([...ids])); } catch { /* storage blocked */ }
}

/** Chapters opened at least once (started, finished or not). */
export function readVisited(trackId: string): Set<string> {
  return readSet(progressKey(trackId));
}

/** Chapters finished. */
export function readDone(trackId: string): Set<string> {
  return readSet(doneKey(trackId));
}

export function readLastLesson(): LastLesson | null {
  try {
    const raw = localStorage.getItem(LAST_KEY);
    const v = raw ? JSON.parse(raw) : null;
    return v && typeof v.track === "string" && typeof v.chapter === "string" ? v : null;
  } catch {
    return null;
  }
}

/** What to store when `next` is open. Opening a chapter says nothing about the section,
 *  so the one stored for that same chapter stays until the reader moves. */
export function mergeLastLesson(prev: LastLesson | null, next: LastLesson): LastLesson {
  if (next.section !== undefined || !prev || prev.track !== next.track || prev.chapter !== next.chapter) return next;
  return { ...next, section: prev.section, sectionTitle: prev.sectionTitle };
}

/** The address that reopens a lesson at the section it was left in. If that section is
 *  gone from the lesson, the reader ignores the #fragment and opens at the start. */
export function lastLessonHref(last: LastLesson, lang?: UrlLang): string {
  return chapterHref(last.track, last.chapter, lang) + (last.section ? `#${last.section}` : "");
}

/** Index of the chapter to continue a track at: the last one read, else the first
 *  unfinished one. null = not started. */
export function resumeIndex(chapters: { id: string }[], done: Set<string>, lastId?: string | null): number | null {
  const at = lastId ? chapters.findIndex((c) => c.id === lastId) : -1;
  if (at >= 0) return at;
  if (!chapters.some((c) => done.has(c.id))) return null;
  const next = chapters.findIndex((c) => !done.has(c.id));
  return next >= 0 ? next : null;
}

/** Remembers the open chapter (and section, once known) for "continue" on the home and track pages. */
export function rememberLastLesson(last: LastLesson) {
  try { localStorage.setItem(LAST_KEY, JSON.stringify(mergeLastLesson(readLastLesson(), last))); } catch { /* storage blocked */ }
}

export function useLessonProgress(trackId: string) {
  // Empty on the first render, as on the server; the stored lists arrive after mounting
  const [visited, setVisited] = useState<Set<string>>(() => new Set());
  const [done, setDoneSet] = useState<Set<string>>(() => new Set());
  useEffect(() => {
    const opened = readVisited(trackId), finished = readDone(trackId);
    setVisited((prev) => (opened.size ? new Set([...opened, ...prev]) : prev));
    setDoneSet((prev) => (finished.size ? new Set([...finished, ...prev]) : prev));
  }, [trackId]);

  const markVisited = useCallback(
    (chapterId: string) => {
      setVisited((prev) => {
        if (prev.has(chapterId)) return prev;
        const next = new Set([...readVisited(trackId), ...prev]);
        next.add(chapterId);
        writeSet(progressKey(trackId), next);
        return next;
      });
    },
    [trackId],
  );

  /** Finish a chapter (on = true) or take it back to "started". */
  const setDone = useCallback(
    (chapterId: string, on: boolean) => {
      setDoneSet((prev) => {
        if (prev.has(chapterId) === on) return prev;
        // Re-read storage so another open tab's progress is not overwritten
        const next = new Set([...readDone(trackId), ...prev]);
        if (on) next.add(chapterId);
        else next.delete(chapterId);
        writeSet(doneKey(trackId), next);
        return next;
      });
    },
    [trackId],
  );

  return { visited, done, markVisited, setDone };
}
