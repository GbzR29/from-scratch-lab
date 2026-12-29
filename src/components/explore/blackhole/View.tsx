"use client";

// ── The view of /explore/black-hole ──────────────────────────────────────────
// The renderer of the black hole lesson over the whole window: from the eyes of the
// faller (`r` given) or from far away. Every ray is traced, on both sides of the
// horizon. The hole sits beside the words in a wide window and above them in a tall one.

import { useEffect, useState } from "react";
import { BLACKHOLE_DEFAULT, drawBlackHole, initBlackHole, type BlackHoleRes } from "@/components/lesson/figures/blackhole/blackholeScene";
import { forwardFrom, type Vec3 } from "@/components/lesson/kit/gl/gl";
import { GLView, type Look, type Size } from "@/components/lesson/kit/gl/GLView";
import { RS_TIME } from "@/lib/explore/fall";

/** The way down, slightly above the disk; looking this way is looking at the hole. */
export const DOWN: Look = { yaw: 2.2, pitch: -0.3, fov: 1.6 };
const AHEAD = forwardFrom(DOWN.yaw, DOWN.pitch);
const FAR: Look = { ...DOWN, pitch: -0.14, fov: 0.85 };
/** The sky is the lesson's: stars and a faint Milky Way, nothing that competes with the hole.
 *  The gas turns at its real pace for this mass: r_s/c is 42 s, so it hardly moves in a minute. */
const PARAMS = { ...BLACKHOLE_DEFAULT, back: 0, band: 0.5, rOut: 9, step: 0.08, spin: 1 / RS_TIME };
/** Falling towards it, light from ahead gains up to several times its energy: cooler gas and a darker exposure keep its colours. */
const FALLING = { temp: 2700, exposure: -1.5 };

/** A tall window sees at least this much to each side (tangent of the angle), so the hole fits in it. */
const SIDE = 0.95;
const widened = (l: Look, aspect: number): Look => ({ ...l, fov: 2 * Math.atan(Math.tan(l.fov / 2) * Math.max(1, SIDE / aspect)) });

export function View({ r, clock, look, onLook, resolution, centred = false, onReady }: {
  /** Distance of the faller, r_s; null = the view from far away. */
  r: number | null;
  /** s */
  clock: number;
  look: Look;
  onLook?: (l: Look) => void;
  resolution: number;
  /** Alone in its box, as on a card, not beside the words. */
  centred?: boolean;
  onReady: () => void;
}) {
  const [shift, setShift] = useState<[number, number]>([0, 0]);
  useEffect(() => {
    if (centred) return;
    const place = () => {
      const w = window.innerWidth, h = window.innerHeight;
      setShift(w >= 860 || w > h * 1.3 ? [0.4, 0] : [0, 0.42]);    // as the stylesheet places the words
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [centred]);

  const draw = (gl: WebGL2RenderingContext, res: BlackHoleRes, size: Size) =>
    drawBlackHole(gl, res, size, widened(r === null ? FAR : look, size.aspect), {
      ...PARAMS, shift,
      ...(r !== null && { ...FALLING, faller: AHEAD.map((v) => -v * r) as Vec3 }),
    }, clock);

  return (
    <GLView<BlackHoleRes> className="xp-gl"
      init={async (gl) => { const res = await initBlackHole(gl); onReady(); return res; }}
      draw={draw} frame={[r, clock, look, shift]} look={look} onLook={onLook} resolution={resolution} phoneAspect={null} />
  );
}
