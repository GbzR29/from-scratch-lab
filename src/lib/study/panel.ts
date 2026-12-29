// ── Notebook size ────────────────────────────────────────────────────────────
// How much of the window the panel takes, chosen by dragging its edge and remembered:
// `w` pixels on computers, `h` of the window's height on phones, and `split`, the
// notes' share of the width when notes and board are side by side.

export interface PanelSize { w: number; h: number; split: number }

export const PANEL_KEY = "panel";
export const DEFAULT_SIZE: PanelSize = { w: 400, h: 0.68, split: 0.38 };

/** Up to this window width the panel is a sheet from below (study.css has the same number). */
export const PHONE_W = 767;
/** Panel width from which notes and board fit side by side. */
export const BOTH_W = 860;
/** Dragged this close to the far edge of the window, the panel fills the screen. */
const SNAP = 90;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Leaves a strip of the page in sight, so the edge can always be dragged back. */
export const clampWidth = (w: number, windowW: number) => Math.round(clamp(w, 320, Math.max(320, windowW - SNAP)));
export const clampHeight = (h: number) => clamp(h, 0.35, 0.88);
export const clampSplit = (s: number) => clamp(s, 0.2, 0.7);

/** `at` = the pointer's distance in pixels from the edge opposite the panel. */
export const snapsToFull = (at: number) => at < SNAP * 0.7;

export function parseSize(v: unknown): PanelSize {
  const o = (v && typeof v === "object" ? v : {}) as Partial<PanelSize>;
  const num = (x: unknown, or: number) => (Number.isFinite(x) ? (x as number) : or);
  return {
    w: Math.max(320, num(o.w, DEFAULT_SIZE.w)),
    h: clampHeight(num(o.h, DEFAULT_SIZE.h)),
    split: clampSplit(num(o.split, DEFAULT_SIZE.split)),
  };
}
