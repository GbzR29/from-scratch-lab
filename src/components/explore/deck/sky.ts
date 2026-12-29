// ── The orders as a sky that steps back ──────────────────────────────────────
// 52 cards are one galaxy. Card n turns everything drawn so far into one point among
// n equal ones, which is n! = n · (n − 1)! as a picture: each level is a sprite, and the
// next level is n copies of it. Between two levels the view zooms about a fixed point.

import { DECK } from "@/lib/explore/deck";

const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const TINTS = ["#8fb0ff", "#ffc48f", "#7fdcea", "#c79bff"];
const YOURS = "#ff8751";
const SPRITE = 1.12;                            // half side of a sprite, in disc radii

/** The same drawing at full size, half, quarter…, so small copies do not flicker. */
type Sprite = HTMLCanvasElement[];

function canvasOf(side: number) {
  const el = document.createElement("canvas");
  el.width = el.height = Math.max(1, Math.round(side));
  return el;
}

function withHalves(full: HTMLCanvasElement): Sprite {
  const all = [full];
  while (all[all.length - 1].width > 24) {
    const from = all[all.length - 1], half = canvasOf(from.width / 2);
    half.getContext("2d")!.drawImage(from, 0, 0, half.width, half.height);
    all.push(half);
  }
  return all;
}

function glow(c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, alpha: number) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(0.25, color + "88"); g.addColorStop(1, color + "00");
  c.globalAlpha = alpha; c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
  c.globalAlpha = 1;
}

function galaxy(side: number): HTMLCanvasElement {
  const el = canvasOf(side), c = el.getContext("2d")!, R = side / 2 / SPRITE;
  let seed = 7;
  const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 2 ** 32; };
  const bell = () => rnd() + rnd() + rnd() - 1.5;
  c.translate(side / 2, side / 2);
  c.globalCompositeOperation = "lighter";
  glow(c, 0, 0, R * 0.95, "#8a7fc0", 0.28);
  glow(c, 0, 0, R * 0.36, "#ffd9b8", 0.95);
  const dot = Math.max(0.7, side / 480);
  for (let i = 0; i < 15000; i++) {
    const far = Math.pow(rnd(), 0.75), r = R * (0.04 + 0.95 * far);
    const a = (i % 2) * Math.PI + 5.2 * Math.sqrt(far) + bell() * (0.75 - 0.35 * far);
    c.globalAlpha = (0.2 + 0.7 * rnd()) * (1.05 - 0.8 * far);
    c.fillStyle = i % 9 === 0 ? "#ffb9a0" : far < 0.25 ? "#ffe6cf" : "#cfd9ff";
    const s = dot * (0.5 + 1.3 * rnd() * rnd());
    c.fillRect(r * Math.cos(a), r * Math.sin(a), s, s);
  }
  return el;
}

export function createSky(radius: number, dpr: number) {
  const side = Math.min(1400, 2 * radius * SPRITE * dpr);
  const sprites: Sprite[] = [withHalves(galaxy(side))];

  /** Where copy i of n sits, in disc radii, and which of them is what was there before. */
  const place = (i: number, n: number) => {
    const r = (1 - 0.8 / Math.sqrt(n)) * Math.sqrt((i + 0.5) / n), a = i * GOLDEN;
    return [r * Math.cos(a), r * Math.sin(a)];
  };
  const yours = (n: number) => Math.round(n * 0.42);
  const sizeIn = (n: number) => 0.86 / Math.sqrt(n);

  function stamp(c: CanvasRenderingContext2D, img: HTMLCanvasElement, x: number, y: number, half: number, turned: number) {
    if (!turned) { c.drawImage(img, x - half, y - half, 2 * half, 2 * half); return; }
    c.save();
    c.translate(x, y); c.rotate(turned);
    c.drawImage(img, -half, -half, 2 * half, 2 * half);
    c.restore();
  }

  /** n copies of a level. `scale` 1 = all of them in view; 1 / sizeIn(n) = only yours, filling the disc. */
  function copies(c: CanvasRenderingContext2D, of: Sprite, n: number, scale: number, x: number, y: number, R: number, px: number, turned = 0) {
    const size = sizeIn(n), most = 1 / size, [yx, yy] = place(yours(n), n);
    const fx = (yx * most) / (most - 1), fy = (yy * most) / (most - 1);      // the point the zoom leaves in place
    const half = size * scale * SPRITE * R;
    const far = Math.log(most / scale) / Math.log(most);                     // 0 close … 1 stepped back
    const img = of.find((s, k) => k === of.length - 1 || s.width < 4 * half * px) ?? of[0];
    const cos = Math.cos(turned), sin = Math.sin(turned);
    const seat = (ux: number, uy: number) => {
      const dx = (fx + (ux - fx) * scale) * R, dy = (fy + (uy - fy) * scale) * R;
      return [x + dx * cos - dy * sin, y + dx * sin + dy * cos];
    };
    c.globalCompositeOperation = "lighter";
    for (let i = 0; i < n; i++) {
      const [ux, uy] = place(i, n), mine = i === yours(n);
      const [cx, cy] = seat(ux, uy);
      if (cx + half < 0 || cy + half < 0 || cx - half > c.canvas.width / px || cy - half > c.canvas.height / px) continue;
      stamp(c, img, cx, cy, half, turned);
      glow(c, cx, cy, half * 0.8, mine ? YOURS : TINTS[n % TINTS.length], (mine ? 0.95 : 0.6) * far);
    }
    c.globalCompositeOperation = "source-over";
    const [oldX, oldY] = seat(yx, yy);
    return { x: oldX, y: oldY, r: size * scale * R, far };
  }

  function level(k: number): Sprite {
    while (sprites.length <= k) {
      const el = canvasOf(side);
      copies(el.getContext("2d")!, sprites[sprites.length - 1], DECK + sprites.length, 1, side / 2, side / 2, side / 2 / SPRITE, 1);
      sprites.push(withHalves(el));
    }
    return sprites[k];
  }

  return {
    /** The sky with `at` cards more than a deck (a fraction = on the way). The whole of it is `turned`, rad. Returns where all that was before sits. */
    draw(c: CanvasRenderingContext2D, at: number, x: number, y: number, turned: number) {
      if (at <= 0) {
        stamp(c, sprites[0][0], x, y, radius * SPRITE, turned);
        return null;
      }
      const k = Math.ceil(at) - 1, n = DECK + k + 1, u = at - k, smooth = u * u * (3 - 2 * u);
      return copies(c, level(k), n, (1 / sizeIn(n)) ** (1 - smooth), x, y, radius, dpr, turned);
    },
  };
}
export type Sky = ReturnType<typeof createSky>;
