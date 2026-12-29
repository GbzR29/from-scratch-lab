"use client";

// ── Notebook and timer hooks ─────────────────────────────────────────────────

import { useCallback, useEffect, useState } from "react";
import { readStored, useStored, writeStored } from "@/lib/study/store";
import { EMPTY_PAGE, isBlank, PAGE_KEY, parsePage, type NotePage } from "@/lib/study/notebook";
import { NO_SAVED, parseSaved, SAVED_KEY, toggleSaved } from "@/lib/study/saved";
import { isRunning, NEW_TIMER, parseTimer, type Timer } from "@/lib/study/timer";

/** The notebook page of a site page, and a way to change it (saved at once). */
export function useNotePage(page: string, title: string) {
  const key = PAGE_KEY + page;
  const value = useStored(key, parsePage, EMPTY_PAGE);
  const update = useCallback((change: (p: NotePage) => Partial<NotePage>) => {
    const now = readStored(key, parsePage);
    const next = { ...now, ...change(now), title: title || now.title, at: Date.now() };
    // A blank page is not kept, unless it only holds spaces being typed
    writeStored(key, isBlank(next) && !next.note ? null : next);
  }, [key, title]);
  return [value, update] as const;
}

/** The saved tracks and lessons, and a way to add or remove one. */
export function useSaved() {
  const saved = useStored(SAVED_KEY, parseSaved, NO_SAVED);
  const toggle = useCallback((page: string, title: string) => {
    const next = toggleSaved(readStored(SAVED_KEY, parseSaved), page, title, Date.now());
    writeStored(SAVED_KEY, next.length ? next : null);
  }, []);
  return [saved, toggle] as const;
}

const TIMER_KEY = "timer";
export const readTimer = () => readStored(TIMER_KEY, parseTimer);
export const saveTimer = (t: Timer) => writeStored(TIMER_KEY, t);

/** The timer and the current time, refreshed while it runs. */
export function useTimer() {
  const timer = useStored(TIMER_KEY, parseTimer, NEW_TIMER);
  const [now, setNow] = useState(0);
  const running = isRunning(timer);
  useEffect(() => {
    setNow(Date.now());
    if (!running) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [running, timer]);
  return { timer, now, running };
}

/** Hands a file to the browser's downloads. */
export function download(name: string, blob: Blob) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

/** "/Physics/chaos" → "Physics-chaos" */
export const fileNameOf = (page: string) => page.replace(/[^\w+#.-]+/g, "-").replace(/^-|-$/g, "") || "notes";
