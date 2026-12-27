"use client";

// ── A figure's settings in a link ─────────────────────────────────────────────
// A figure that can be shared keeps its settings in one query parameter,
// ?<id>=<value>, on whatever page shows it: the lesson or its simulator page.
// The figure encodes and decodes its own value (packNumbers below covers the
// usual case, a handful of slider values); this file reads the value once on
// load, scrolls the figure into view and copies the link. The id and the value
// format are in links people have sent: keep both stable.
// Model: figures/gamedev/PlatformerFigure (?jump=…). The score editor
// (figures/music/score) predates this and has its own ?score=.

import { useEffect, useRef, useState } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { Btn } from "./figure";

/** { h: 3.2, t: 0.35 } → "h3.2_t0.35". Keys are lowercase letters; values are rounded to 3 decimals. */
export function packNumbers(values: Record<string, number>): string {
  return Object.entries(values).map(([k, n]) => `${k}${+n.toFixed(3)}`).join("_");
}

/** "h3.2_t0.35" → { h: 3.2, t: 0.35 }. Pieces that do not parse are dropped, so a mangled link still opens. */
export function unpackNumbers(text: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const piece of text.split("_")) {
    const m = /^([a-z]+)(-?\d+(?:\.\d+)?)$/.exec(piece);
    if (m) out[m[1]] = Number(m[2]);
  }
  return out;
}

/** A number from a link, kept inside the slider's range; the default when it is missing. */
export const fromLink = (v: number | undefined, min: number, max: number, fallback: number) =>
  v === undefined || !Number.isFinite(v) ? fallback : Math.min(max, Math.max(min, v));

/**
 * Calls `apply` once, after the first render, when the page was opened with
 * ?<id>=…, and scrolls the element marked data-share-for="<id>" into view.
 * After the first render, so the server HTML and the first client render agree.
 */
export function useFromLink(id: string, apply: (value: string) => void) {
  const applyRef = useRef(apply);
  applyRef.current = apply;
  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get(id);
    if (value === null) return;
    applyRef.current(value);
    document.querySelector(`[data-share-for="${id}"]`)?.scrollIntoView({ block: "center" });
  }, [id]);
}

/** "copy a link" for the figure's head: this page's address with ?<id>=<value()>. */
export function ShareLinkBtn({ id, value, t }: { id: string; value: () => string; t?: TrackTranslations }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    const url = new URL(window.location.href);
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
