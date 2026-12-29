"use client";

// ── Notebook size: window size, dragging and what is remembered ──────────────

import { useCallback, useState, useSyncExternalStore } from "react";
import { readStored, useStored, writeStored } from "@/lib/study/store";
import { BOTH_W, clampHeight, clampWidth, DEFAULT_SIZE, PANEL_KEY, parseSize, PHONE_W, type PanelSize } from "@/lib/study/panel";

function onResize(listener: () => void) {
  window.addEventListener("resize", listener);
  return () => window.removeEventListener("resize", listener);
}

export function usePanelSize(full: boolean) {
  const windowW = useSyncExternalStore(onResize, () => window.innerWidth, () => 1280);
  const windowH = useSyncExternalStore(onResize, () => window.innerHeight, () => 800);
  const stored = useStored(PANEL_KEY, parseSize, DEFAULT_SIZE);
  // While an edge is being dragged the size lives here, and is stored on release
  const [dragged, setDragged] = useState<Partial<PanelSize> | null>(null);
  const size = { ...stored, ...dragged };

  const save = useCallback((change: Partial<PanelSize>) => {
    setDragged(null);
    writeStored(PANEL_KEY, { ...readStored(PANEL_KEY, parseSize), ...change });
  }, []);

  const phone = windowW <= PHONE_W;
  const w = clampWidth(size.w, windowW);
  return {
    windowW, windowH, phone, w, h: clampHeight(size.h), split: size.split,
    /** The width the page makes room for: it follows on release, not on every step of a drag. */
    room: clampWidth(stored.w, windowW),
    /** Whether notes and board fit side by side. */
    wide: !phone && (full ? windowW : w) >= BOTH_W,
    drag: setDragged, save,
  };
}
