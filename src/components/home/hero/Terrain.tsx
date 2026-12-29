"use client";

// ── Hero figure: a flat grid becomes a mountain ─────────────────────────────
// A square sheet of n × n cells, two triangles each, whose corners are lifted by
// a height function; more divisions, more detail. Drawn on a 2D canvas, far
// triangles first, each shaded by how much it faces the light. It turns slowly
// until it is dragged. The live version of the engraving beside the home title.

import { useEffect, useRef, useState } from "react";
import { HeroFrame, useHeroClock, type HeroProps } from "./frame";

const HEIGHT = 0.68, TILT = 0.385;
const LIGHT = [-0.6, -0.22, 0.77];

/** Ground height at (x, y), both from −1 to 1; zero along the edges. */
function height(x: number, y: number) {
  const edge = (1 - x * x) * (1 - y * y);
  const ridges = 1 + 0.23 * Math.cos(8 * x - 3 * y) + 0.18 * Math.sin(13 * y + 1) + 0.08 * Math.sin(25 * x + 6 * y);
  return HEIGHT * edge * Math.exp(-1.8 * (x * x + y * y)) * ridges;
}

/** A corner: where it lands on the canvas (sx, sy) and where it is after turning (x, depth, z). */
interface Corner { sx: number; sy: number; x: number; depth: number; z: number }

function draw(canvas: HTMLCanvasElement, n: number, turn: number) {
  const ctx = canvas.getContext("2d");
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!ctx || !w) return;
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const pw = Math.round(w * ratio), ph = Math.round(h * ratio);
  if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const css = getComputedStyle(canvas);
  const dark = document.documentElement.classList.contains("dark");
  const scale = Math.min(w * 0.34, h * 0.56);
  ctx.fillStyle = css.getPropertyValue("--hm-accent");
  ctx.beginPath();
  ctx.arc(w * 0.67, h * 0.3, scale * 0.36, 0, 2 * Math.PI);
  ctx.fill();

  const cos = Math.cos(turn), sin = Math.sin(turn);
  const corner = (i: number, j: number): Corner => {
    const gx = (2 * i) / n - 1, gy = (2 * j) / n - 1;
    const x = gx * cos - gy * sin, depth = gx * sin + gy * cos, z = height(gx, gy);
    return { sx: w * 0.5 + scale * x, sy: h * 0.62 + scale * (depth * TILT - z * 0.95), x, depth, z };
  };
  const at = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => corner(i, j)));
  const triangles: [Corner, Corner, Corner][] = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      triangles.push([at[i][j], at[i + 1][j], at[i + 1][j + 1]], [at[i + 1][j + 1], at[i][j + 1], at[i][j]]);
    }
  }
  const far = (t: Corner[]) => t[0].depth + t[1].depth + t[2].depth;
  triangles.sort((a, b) => far(a) - far(b));

  ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(0.5, 1.2 - n * 0.018);
  ctx.strokeStyle = css.color;
  for (const [a, b, c] of triangles) {
    // the triangle's normal, from two of its sides
    const ux = b.x - a.x, uy = b.depth - a.depth, uz = b.z - a.z;
    const vx = c.x - a.x, vy = c.depth - a.depth, vz = c.z - a.z;
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const lit = Math.max(0, (nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]) / Math.hypot(nx, ny, nz));
    ctx.fillStyle = `hsl(45 10% ${dark ? 14 + 36 * lit : 48 + 50 * lit}%)`;
    ctx.beginPath();
    ctx.moveTo(a.sx, a.sy);
    ctx.lineTo(b.sx, b.sy);
    ctx.lineTo(c.sx, c.sy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

export default function Terrain({ ui, num, onNext, figNo }: HeroProps) {
  const [n, setN] = useState(18);
  const figRef = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const turn = useRef(0.47), held = useRef<number | null>(null), touched = useRef(false);
  const divisions = useRef(n);
  const paint = () => { if (canvas.current) draw(canvas.current, divisions.current, turn.current); };

  useEffect(() => { divisions.current = n; paint(); }, [n]);
  // the clock may not run (reduced motion), so a new size or theme repaints by itself
  useEffect(() => {
    const size = new ResizeObserver(paint), theme = new MutationObserver(paint);
    size.observe(canvas.current!);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => { size.disconnect(); theme.disconnect(); };
  }, []);
  useHeroClock(figRef, dt => {
    if (touched.current) return;
    turn.current += dt * 0.16;
    paint();
  });

  return (
    <HeroFrame figRef={figRef} ui={ui} onNext={onNext} figNo={figNo} paper
      caption={ui.homeFigTerrainCaption ?? "a grid becomes a mountain"}
      aria={ui.homeFigTerrainAria ?? "A mountain made of triangles; more divisions of the grid show more detail"}
      slider={{ label: ui.homeFigTerrainSlider ?? "divisions per side n", value: String(n), min: 2, max: 44, step: 1, at: n, set: setN }}
      formula={<>2<i>n</i>² = <b>{num(2 * n * n, 0)}</b> {ui.homeFigTerrainUnit ?? "triangles"}</>}
      stage={
        <canvas ref={canvas} className="hm-terrain"
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); held.current = e.clientX; touched.current = true; }}
          onPointerMove={(e) => {
            if (held.current === null) return;
            turn.current -= (e.clientX - held.current) * 0.01;
            held.current = e.clientX;
            paint();
          }}
          onLostPointerCapture={() => { held.current = null; }} />
      } />
  );
}
