// ── Notebook ─────────────────────────────────────────────────────────────────
// One notebook page per site page (a lesson, a track, a simulator): a text note and
// the sheets of its board. The same page serves every language of the lesson.

import { decodeSegment, langOfPath } from "@/lib/tracks/urls";
import { parseSaved, type SavedPage } from "./saved";

/** A pen stroke: colour number, width and x0, y0, x1, y1… in sheet units. */
export interface Stroke { c: number; w: number; p: number[] }
export type Sheet = Stroke[];

export interface NotePage {
  /** The site page's title, in the language it was last edited in. */
  title: string;
  note: string;
  sheets: Sheet[];
  /** Last change, epoch ms. */
  at: number;
}

export const EMPTY_PAGE: NotePage = { title: "", note: "", sheets: [], at: 0 };
export const PAGE_KEY = "page:";

// ── Addresses ────────────────────────────────────────────────────────────────

/** "/pt/C%2B%2B/x" → "/C++/x" */
export function pageOf(pathname: string): string {
  const en = langOfPath(pathname) === "pt" ? pathname.slice(3) || "/" : pathname;
  return en.split("/").map(decodeSegment).join("/").replace(/(.)\/$/, "$1");
}

/** The English address of a notebook page. */
export const hrefOfPage = (page: string) => page.split("/").map(encodeURIComponent).join("/");

// ── Reading and tidying ──────────────────────────────────────────────────────

function parseStroke(v: unknown): Stroke | null {
  const s = v as Partial<Stroke> | null;
  if (!s || !Array.isArray(s.p) || s.p.length < 2 || s.p.length % 2 || !s.p.every(Number.isFinite)) return null;
  return { c: Number.isInteger(s.c) ? s.c! : 0, w: Number.isFinite(s.w) ? s.w! : 4, p: s.p };
}

/** Accepts anything (old data, a file from elsewhere) and keeps what makes sense. */
export function parsePage(v: unknown): NotePage {
  if (!v || typeof v !== "object") return EMPTY_PAGE;
  const o = v as Partial<NotePage>;
  return {
    title: typeof o.title === "string" ? o.title : "",
    note: typeof o.note === "string" ? o.note : "",
    sheets: Array.isArray(o.sheets)
      ? o.sheets.map((s) => (Array.isArray(s) ? s.map(parseStroke).filter((x) => x !== null) : []))
      : [],
    at: Number.isFinite(o.at) ? o.at! : 0,
  };
}

/** Replaces sheet `i`; blank sheets at the end are dropped. */
export function withSheet(sheets: Sheet[], i: number, sheet: Sheet): Sheet[] {
  const next = Array.from({ length: Math.max(sheets.length, i + 1) }, (_, k) => (k === i ? sheet : sheets[k] ?? []));
  while (next.length && next[next.length - 1].length === 0) next.pop();
  return next;
}

export const isBlank = (p: NotePage) => !p.note.trim() && p.sheets.every((s) => s.length === 0);

// ── Backup ───────────────────────────────────────────────────────────────────

/** `saved` is missing from files made before bookmarks existed. */
export interface Backup { app: "from-scratch-lab"; version: 1; pages: Record<string, NotePage>; saved?: SavedPage[] }

export const makeBackup = (pages: Record<string, NotePage>, saved: SavedPage[] = []): Backup =>
  ({ app: "from-scratch-lab", version: 1, pages, saved });

/** The pages and bookmarks of a backup file, or null if it is not one. */
export function readBackup(text: string): { pages: Record<string, NotePage>; saved: SavedPage[] } | null {
  try {
    const v = JSON.parse(text) as Partial<Backup>;
    if (v?.app !== "from-scratch-lab" || !v.pages || typeof v.pages !== "object") return null;
    const pages = Object.entries(v.pages).filter(([k]) => k.startsWith("/")).map(([k, p]) => [k, parsePage(p)]);
    return { pages: Object.fromEntries(pages), saved: parseSaved(v.saved) };
  } catch {
    return null;
  }
}

/** Joins an imported page to the one here. Nothing is lost, and importing the same file twice changes nothing. */
export function mergePage(here: NotePage, other: NotePage): NotePage {
  const note = here.note.includes(other.note) ? here.note
    : other.note.includes(here.note) ? other.note
    : `${here.note.trimEnd()}\n\n${other.note}`;
  const seen = new Set(here.sheets.map((s) => JSON.stringify(s)));
  const extra = other.sheets.filter((s) => s.length && !seen.has(JSON.stringify(s)));
  return { title: here.title || other.title, note, sheets: [...here.sheets, ...extra], at: Math.max(here.at, other.at) };
}
