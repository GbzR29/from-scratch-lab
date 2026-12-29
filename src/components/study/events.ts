// ── Notebook events ──────────────────────────────────────────────────────────
// How a bookmark anywhere on the page reaches the notebook button in the top bar.

export const SAVED_EVENT = "study:saved";

export const send = (name: string) => window.dispatchEvent(new Event(name));
