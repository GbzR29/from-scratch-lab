// ── Saved tracks and lessons ─────────────────────────────────────────────────
// The reader's bookmarks, newest first. Each is a notebook page address ("/Physics",
// "/Physics/chaos"), the same in every language.

export interface SavedPage {
  page: string;
  /** Its title, in the language it was saved in. */
  title: string;
  at: number;
}

export const SAVED_KEY = "saved";
export const NO_SAVED: SavedPage[] = [];

/** Accepts anything and keeps what makes sense, once each. */
export function parseSaved(v: unknown): SavedPage[] {
  if (!Array.isArray(v)) return NO_SAVED;
  const seen = new Set<string>();
  return v.flatMap((x: Partial<SavedPage> | null) => {
    if (!x || typeof x.page !== "string" || !x.page.startsWith("/") || seen.has(x.page)) return [];
    seen.add(x.page);
    return [{ page: x.page, title: typeof x.title === "string" ? x.title : "", at: Number.isFinite(x.at) ? x.at! : 0 }];
  });
}

export const isSaved = (list: SavedPage[], page: string) => list.some((s) => s.page === page);

export function toggleSaved(list: SavedPage[], page: string, title: string, now: number): SavedPage[] {
  return isSaved(list, page) ? list.filter((s) => s.page !== page) : [{ page, title, at: now }, ...list];
}

/** Joins the bookmarks of a backup to the ones here. */
export function mergeSaved(here: SavedPage[], other: SavedPage[]): SavedPage[] {
  return parseSaved([...here, ...other]).sort((a, b) => b.at - a.at);
}

/** "/Physics" → { track: "Physics" }, "/Physics/chaos" → { track: "Physics", chapter: "chaos" } */
export function partsOf(page: string): { track: string; chapter?: string } {
  const [track, chapter] = page.slice(1).split("/");
  return { track, chapter };
}
