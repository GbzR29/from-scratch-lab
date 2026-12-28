// ── Heading ids ───────────────────────────────────────────────────────────────
// The #fragment of a lesson section. It comes from the English heading in every
// language, so a link to a section keeps working when the reader's language (or
// the translation of the heading) changes.

import { Children, type ReactNode } from "react";
import { englishOf } from "@/lib/tracks/tx";

export function slug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .trim();
}

export function headingId(children: ReactNode): string {
  return slug(Children.toArray(children).map((c) => (typeof c === "string" ? englishOf(c) : String(c))).join(""));
}

/** The heading a #fragment names: its id, or the id it had while translated headings made their own (up to 2026-12-28). */
export function findHeading(root: HTMLElement, hash: string): HTMLElement | null {
  const all = Array.from(root.querySelectorAll<HTMLElement>("h2[id], h3[id]"));
  return all.find((h) => h.id === hash) ?? all.find((h) => slug(h.textContent ?? "") === hash) ?? null;
}

/**
 * The section being read: the last heading above the upper third of the window.
 * A jump leaves its heading "rest" pixels down, under the sticky bar, which in a
 * very short window is already past that third, so the line is never above it.
 */
export function readingIndex(tops: number[], windowHeight: number, rest: number): number {
  const line = Math.max(windowHeight / 3, rest + 8);
  return tops.findLastIndex((top) => top < line);
}

// The last jump to a section, until the reader scrolls by hand. While the page is
// still gliding there, the sections passing by are not the one being read.
const GLIDE_MS = 1500;
let jump: { id: string; at: number } | null = null;
let watching = false;

/** Tells that the page is jumping to this section ("" = to none, as when a chapter opens). */
export function noteJump(id: string) {
  jump = id ? { id, at: performance.now() } : null;
  if (watching) return;
  watching = true;
  const forget = () => { jump = null; };
  const keys = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);
  window.addEventListener("wheel", forget, { passive: true });
  window.addEventListener("touchmove", forget, { passive: true });
  window.addEventListener("keydown", (e) => { if (keys.has(e.key)) forget(); });
  window.addEventListener("mousedown", (e) => { if (e.target === document.documentElement) forget(); });   // the scroll bar
}

/** id of the section being read ("" = before the first one, null = not a lesson). */
export function readingHeadingId(): string | null {
  const all = Array.from(document.querySelectorAll<HTMLElement>(".lesson-body article :is(h2, h3)[id]")).filter((h) => h.offsetParent);
  if (all.length === 0) return null;
  const target = jump && all.find((h) => h.id === jump!.id);
  if (jump && target) {
    const top = target.getBoundingClientRect().top;
    if (performance.now() - jump.at < GLIDE_MS || (top >= 0 && top < window.innerHeight)) return target.id;
  }
  const rest = parseFloat(getComputedStyle(all[0]).scrollMarginTop) || 0;
  return all[readingIndex(all.map((h) => h.getBoundingClientRect().top), window.innerHeight, rest)]?.id ?? "";
}
