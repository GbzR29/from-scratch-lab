// ── The damped spring's settings in a link (?spring=…) ───────────────────────
// f frequency (Hz) · z damping ratio ζ · x where the target is, 0 to 1.
// These letters are in links people have sent: never rename one; a new setting
// gets a new letter. Ranges match the sliders in SpringFigure.

import { fromLink, packNumbers, unpackNumbers } from "@/components/lesson/kit/linkNumbers";

export const SPRING_LINK = "spring";
export type SpringSettings = { f: number; z: number; target: number };
export const SPRING_START: SpringSettings = { f: 2, z: 0.35, target: 0.75 };

export const springToLink = ({ f, z, target }: SpringSettings): string => packNumbers({ f, z, x: target });

export function springFromLink(text: string): SpringSettings {
  const n = unpackNumbers(text), s = SPRING_START;
  return { f: fromLink(n.f, 0.3, 6, s.f), z: fromLink(n.z, 0, 2.5, s.z), target: fromLink(n.x, 0, 1, s.target) };
}
