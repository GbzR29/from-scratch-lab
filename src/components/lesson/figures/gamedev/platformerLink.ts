// ── The platformer figure's settings in a link (?jump=…) ─────────────────────
// h jump height · t time to apex · c coyote window · b buffer window ·
// a air control · f fall gravity × · o the four assists as bits (1 coyote,
// 2 buffer, 4 variable height, 8 faster fall). These letters are in links
// people have sent: never rename one; a new setting gets a new letter.
// Ranges match the sliders in PlatformerFigure.

import { fromLink, packNumbers, unpackNumbers } from "@/components/lesson/kit/linkNumbers";
import { DEFAULT_TUNING, type Tuning } from "./platformer";

export const JUMP_LINK = "jump";

const ASSISTS = ["useCoyote", "useBuffer", "useCut", "useFall"] as const;

export function tuningToLink(k: Tuning): string {
  const bits = ASSISTS.reduce((sum, key, i) => sum + (k[key] ? 1 << i : 0), 0);
  return packNumbers({ h: k.jumpHeight, t: k.timeToApex, c: k.coyote, b: k.buffer, a: k.airControl, f: k.fallMultiplier, o: bits });
}

export function tuningFromLink(text: string): Tuning {
  const v = unpackNumbers(text), d = DEFAULT_TUNING;
  const bits = v.o === undefined ? 15 : Math.round(fromLink(v.o, 0, 15, 15));
  return {
    ...d,
    jumpHeight: fromLink(v.h, 1.5, 5, d.jumpHeight),
    timeToApex: fromLink(v.t, 0.2, 0.7, d.timeToApex),
    coyote: fromLink(v.c, 0, 0.25, d.coyote),
    buffer: fromLink(v.b, 0, 0.25, d.buffer),
    airControl: fromLink(v.a, 0, 1, d.airControl),
    fallMultiplier: fromLink(v.f, 1, 3, d.fallMultiplier),
    useCoyote: (bits & 1) !== 0,
    useBuffer: (bits & 2) !== 0,
    useCut: (bits & 4) !== 0,
    useFall: (bits & 8) !== 0,
  };
}
