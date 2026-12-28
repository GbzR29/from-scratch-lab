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

/** The section being read: the last heading above the upper third of the window ("" = before the first one, null = not a lesson). */
export function readingHeadingId(): string | null {
  const all = Array.from(document.querySelectorAll<HTMLElement>(".lesson-body article :is(h2, h3)[id]")).filter((h) => h.offsetParent);
  if (all.length === 0) return null;
  return all.filter((h) => h.getBoundingClientRect().top < window.innerHeight / 3).at(-1)?.id ?? "";
}
