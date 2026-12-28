// ── The settings the figures on the page have now ─────────────────────────────
// Every figure with a "share these settings" button registers here (ShareLinkBtn
// does it). Two uses: changing between English and Portuguese loads another page,
// so the changed settings are carried to it; and an error report can include them.
// No React and nothing heavy: the language menu of every page imports this.

const live = new Map<string, { value: () => string; start: string }>();

/** Announces a figure's settings; returns the function that withdraws them. */
export function registerSettings(id: string, value: () => string): () => void {
  const entry = { value, start: value() };
  live.set(id, entry);
  return () => { if (live.get(id) === entry) live.delete(id); };
}

/** The figures with a share button on this page, by their names in the address. */
export const liveIds = (): string[] => [...live.keys()];

/** Settings that are not the figure's initial ones, or that replace some in the address (`search`). */
export function changedSettings(search: string): Record<string, string> {
  const inUrl = new URLSearchParams(search);
  const out: Record<string, string> = {};
  for (const [id, { value, start }] of live) {
    const now = value();
    if (now !== (inUrl.get(id) ?? start)) out[id] = now;
  }
  return out;
}

const KEY = "figure-settings";

/** Before leaving for `path`, the same page in another language: keep what was changed. */
export function carrySettings(path: string, search: string) {
  try { sessionStorage.setItem(KEY, JSON.stringify({ path, settings: changedSettings(search) })); } catch { /* no storage: the page opens as its address says */ }
}

/** What was carried here for this figure, once. */
export function takeCarried(id: string): string | null {
  try {
    const { path, settings } = JSON.parse(sessionStorage.getItem(KEY) ?? "{}");
    const mine = path === window.location.pathname ? settings?.[id] : undefined;
    if (typeof mine !== "string") return null;
    // Removed a moment later: in development React runs the first effects twice
    setTimeout(() => { try { sessionStorage.removeItem(KEY); } catch { /* same */ } });
    return mine;
  } catch {
    return null;
  }
}
