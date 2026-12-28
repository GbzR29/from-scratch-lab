"use client";

// ── A figure's settings in a link ─────────────────────────────────────────────
// A figure that can be shared keeps its settings in one query parameter,
// ?<id>=<value>, on whatever page shows it: the lesson or its simulator page.
// The figure encodes and decodes its own value (packNumbers in linkNumbers.ts covers the
// usual case, a handful of slider values); this file reads the value once on
// load, scrolls the figure into view and copies the link. The id and the value
// format are in links people have sent: keep both stable.
// Model: figures/gamedev/PlatformerFigure (?jump=…). The score editor
// (figures/music/score) predates this and has its own ?score=.

import { useEffect, useRef, useState } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { Btn } from "./figure";
import { liveIds, registerSettings, takeCarried } from "./liveSettings";

/**
 * Calls `apply` once, after the first render, when the page was opened with
 * ?<id>=…, and scrolls the element marked data-share-for="<id>" into view. After a
 * change of language it gets the settings the figure had, and a lesson stays at its section.
 * After the first render, so the server HTML and the first client render agree.
 */
export function useFromLink(id: string, apply: (value: string) => void) {
  const applyRef = useRef(apply);
  applyRef.current = apply;
  useEffect(() => {
    const linked = new URLSearchParams(window.location.search).get(id), carried = takeCarried(id);
    const value = carried ?? linked;
    if (value === null) return;
    applyRef.current(value);
    if (linked === null || (carried !== null && window.location.hash)) return;
    const el = document.querySelector<HTMLElement>(`[data-share-for="${id}"]`);
    if (!el) return;
    // Centred when it fits; a figure taller than the window (phones) starts under the sticky bar
    const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 49;
    const box = el.getBoundingClientRect(), spare = window.innerHeight - bar - box.height;
    window.scrollTo({ top: window.scrollY + box.top - bar - Math.max(12, spare / 2), behavior: "instant" });
  }, [id]);
}

/** "copy a link" for the figure's head: this page's address with ?<id>=<value()>. */
export function ShareLinkBtn({ id, value, t }: { id: string; value: () => string; t?: TrackTranslations }) {
  const [copied, setCopied] = useState(false);
  const valueRef = useRef(value);
  valueRef.current = value;
  useEffect(() => registerSettings(id, () => valueRef.current()), [id]);
  const copy = () => {
    const url = new URL(window.location.href);
    // Only this figure's settings: with another figure's too, the page could open at the other one
    for (const other of liveIds()) url.searchParams.delete(other);
    url.searchParams.set(id, value());
    url.hash = "";
    // writeText rejects when the page may not use the clipboard; say "copied" only when it worked
    navigator.clipboard?.writeText(url.toString()).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }, () => {});
  };
  return (
    <Btn onClick={copy} title={tx(t, "figShare_title", "Copy a link that opens this figure with these settings")}>
      {copied ? tx(t, "figShare_copied", "link copied") : tx(t, "figShare_copy", "share these settings")}
    </Btn>
  );
}
