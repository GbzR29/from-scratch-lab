// ── The 52 cards ─────────────────────────────────────────────────────────────
// Each face is drawn once, at the size it has on the table, and then only moved. A
// shuffle turns the cards over into one pile, cuts it in two and back a few times, and
// deals them out in the new order.

import { DECK } from "@/lib/explore/deck";
import { clamp, ease } from "../draw";

const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const SUITS = ["♠", "♥", "♣", "♦"].map((s) => s + "\uFE0E");       // text, never emoji
const BLACK = "#182035", RED = "#d2452c";
const GATHER = 430, CUTS = 520, DEAL = 560, APART = 11, EARLIER = 4;   // ms; APART and EARLIER: between a card and the next
/** Where the dealing starts and ends, ms since the shuffle. */
export const DEALING = GATHER + DECK * EARLIER + CUTS, SHUFFLE = DEALING + DECK * APART + DEAL;

export interface Box { x: number; y: number; w: number; h: number }

const RATIO = 1.42, PAD = 0.16;                 // height / width, and room for the shadow, in widths

export function createCards(family: string, dpr: number) {
  let width = 0, faces: (HTMLCanvasElement | undefined)[] = [];

  function sheet(W: number, paint: (c: CanvasRenderingContext2D, H: number) => void) {
    const el = document.createElement("canvas"), H = W * RATIO, pad = W * PAD, c = el.getContext("2d")!;
    el.width = Math.ceil((W + 2 * pad) * dpr); el.height = Math.ceil((H + 2 * pad) * dpr);
    c.setTransform(dpr, 0, 0, dpr, (pad + W / 2) * dpr, (pad + H / 2) * dpr);
    c.beginPath(); c.roundRect(-W / 2, -H / 2, W, H, W * 0.08);
    c.shadowColor = "rgba(2,6,20,0.7)"; c.shadowBlur = W * 0.13 * dpr; c.shadowOffsetY = W * 0.04 * dpr;
    paint(c, H);
    return el;
  }

  const face = (card: number, W: number) => sheet(W, (c, H) => {
    const g = c.createLinearGradient(-W / 2, -H / 2, W / 2, H / 2);
    g.addColorStop(0, "#fffdf4"); g.addColorStop(1, "#e4ddce");
    c.fillStyle = g; c.fill();
    c.shadowColor = "transparent";
    c.strokeStyle = "rgba(120,112,100,0.6)"; c.lineWidth = 0.6; c.stroke();
    const suit = Math.floor(card / 13), rank = RANKS[card % 13];
    c.fillStyle = suit % 2 ? RED : BLACK;
    c.textAlign = "center"; c.textBaseline = "middle";
    const mark = (text: string, x: number, y: number, px: number, font = family) => { c.font = `${font === family ? 600 : 400} ${px}px ${font}`; c.fillText(text, x, y); };
    if (W < 58) {                               // small: only what can still be read
      mark(rank, 0, -H * 0.2, W * 0.5);
      mark(SUITS[suit], 0, H * 0.21, W * 0.6, "serif");
      return;
    }
    mark(SUITS[suit], 0, H * 0.03, W * 0.56, "serif");
    for (let k = 0; k < 2; k++) {
      mark(rank, -W * 0.34, -H * 0.375, W * 0.23);
      mark(SUITS[suit], -W * 0.34, -H * 0.245, W * 0.2, "serif");
      c.rotate(Math.PI);
    }
  });

  const reverse = (W: number) => sheet(W, (c, H) => {
    c.fillStyle = "#f3ede0"; c.fill();
    c.shadowColor = "transparent";
    const x = -W * 0.43, y = -H / 2 + W * 0.07, w = W * 0.86, h = H - W * 0.14;
    c.beginPath(); c.roundRect(x, y, w, h, W * 0.05); c.fillStyle = "#e8693a"; c.fill();
    c.clip();
    c.strokeStyle = "rgba(255,240,224,0.55)"; c.lineWidth = Math.max(0.5, W * 0.012);
    c.beginPath();
    for (let k = -H; k < H; k += W * 0.13) { c.moveTo(x, k); c.lineTo(x + w, k + w); c.moveTo(x, k); c.lineTo(x + w, k - w); }
    c.stroke();
  });

  return {
    /** The deck `ms` after a shuffle began, from the order `before` to `order`. `gone` 0 … 1 draws it into one point. */
    draw(c: CanvasRenderingContext2D, box: Box, before: number[], order: number[], ms: number, gone: number) {
      // As many columns as give the biggest cards
      let cols = 13, cw = 0;
      for (let k = 7; k <= 18; k++) {
        const size = Math.min(box.w / k, box.h / Math.ceil(DECK / k) / RATIO);
        if (size > cw) { cw = size; cols = k; }
      }
      const W = cw * 0.89, rows = Math.ceil(DECK / cols), ch = cw * RATIO;
      if (Math.abs(width - W) > 0.01) { width = W; faces = []; }
      const left = box.x + (box.w - cols * cw) / 2, top = box.y + (box.h - rows * ch) / 2;
      const slotX = (i: number) => left + ((i % cols) + 0.5) * cw, slotY = (i: number) => top + (Math.floor(i / cols) + 0.5) * ch;
      const mx = box.x + box.w / 2, my = box.y + box.h / 2;
      const from = new Map(before.map((card, i) => [card, i]));
      const cut = Math.sin(Math.PI * 2 * clamp((ms - DEALING + CUTS) / CUTS)) ** 2;     // the two halves, apart and back twice

      // From the bottom of the pile up, so the first card dealt is the top one
      for (let i = DECK - 1; i >= 0; i--) {
        const card = order[i], was = from.get(card)!;
        const u = ease(clamp((ms - was * EARLIER) / GATHER)), d = clamp((ms - DEALING - i * APART) / DEAL), v = 1 - (1 - d) ** 3;
        const lean = Math.sin(i * 7.3) * 0.05, half = i % 2 ? 1 : -1, piled = u * (1 - v);
        const px = mx + half * cut * W * 0.62, py = my + (i - DECK / 2) * W * 0.004;
        const [ax, ay] = d > 0 ? [slotX(i), slotY(i)] : [slotX(was), slotY(was)];
        let x = ax + (px - ax) * piled, y = ay + (py - ay) * piled - Math.sin(Math.PI * (d > 0 ? v : u)) * W * 0.25;
        x += (mx - x) * gone; y += (my - y) * gone;
        const over = d > 0 ? 1 - v : u;                                   // 0 = face up, 1 = face down
        const flip = Math.max(0.03, Math.abs(Math.cos(Math.PI * over)));
        const lift = 1 + 0.14 * Math.sin(Math.PI * (d > 0 ? v : 0)), k = lift * (1 - 0.85 * gone);
        const index = over < 0.5 ? card : DECK;
        const img = (faces[index] ??= index === DECK ? reverse(W) : face(card, W));
        const iw = W * (1 + 2 * PAD), ih = W * RATIO + 2 * W * PAD;
        c.save();
        c.globalAlpha = 1 - gone;
        c.translate(x, y);
        c.rotate(piled * (lean + half * cut * 0.14) + gone * lean * 20);
        c.scale(k * flip, k);
        c.drawImage(img, -iw / 2, -ih / 2, iw, ih);
        c.restore();
      }
      return ms < SHUFFLE;
    },
  };
}
export type Cards = ReturnType<typeof createCards>;
