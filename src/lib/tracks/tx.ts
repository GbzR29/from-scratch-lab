// src/lib/tracks/tx.ts
import type { TrackTranslations } from "./types";

/**
 * Returns the translated string for `key`, or `fallback` when the bundle has no
 * entry for it. Chapters always pass real English prose as the fallback, so a
 * missing translation degrades to English instead of showing a key name.
 */
export function tx(t: TrackTranslations, key: string, fallback: string): string {
  const val = t?.[key];
  if (!val) return fallback;
  // Titles win: a label may share a heading's translation but not its English
  if (val !== fallback && val.length <= MAX_HEADING && (key.endsWith("Title") || !english.has(val))) english.set(val, fallback);
  return val;
}

// ── Back to English ──────────────────────────────────────────────────────────
// Short translated texts remember their English, so a section's #fragment can
// be the same in every language (components/lesson/headingId.ts).
const MAX_HEADING = 160;
const english = new Map<string, string>();

/** The English a translated text came from, or the text itself. */
export const englishOf = (text: string): string => english.get(text) ?? text;
