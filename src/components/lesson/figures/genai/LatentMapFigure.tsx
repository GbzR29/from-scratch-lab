"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { Btn, C, Choice, Figure, Handle, Readout, Row, T, clamp, f2, lerp, plot, useDrag, useVisible } from "@/components/lesson/kit/figure";
import { readLatentMap } from "./model";
import { LATENT_URL, ModelStatus, Pixels, iconNames, useModel } from "./parts";

// ── What this figure shows ────────────────────────────────────────────────────
// A variational autoencoder whose latent space has two numbers, so it can be
// drawn: every point of the plane decodes to a 16×16 image. Below, a walk
// between two drawings through the latent space and the same walk in pixels.

const R = 2.7, SIDE = 300, TILES = 13;
const P = plot({ W: SIDE, H: SIDE, x0: -R, x1: R, y0: -R, y1: R });
const COLORS = [C.sky, C.amber, C.pink];
const WALK = 7;

export function LatentMapFigure({ t }: { t?: TrackTranslations }) {
  const vis = useVisible<HTMLDivElement>();
  const loaded = useModel(LATENT_URL, readLatentMap, vis.on);
  const [z, setZ] = useState({ x: -0.43, y: 1.72 });
  const [view, setView] = useState<"points" | "images">("points");
  const map = useRef<HTMLCanvasElement>(null);
  const L = (k: string, en: string) => tx(t, `figGenLat_${k}`, en);
  const names = iconNames(t), model = loaded.model;

  const drag = useDrag<"z">(() => "z", (_, p) => {
    const q = P.inv(p);
    setZ({ x: clamp(q.x, -R, R), y: clamp(q.y, -R, R) });
  });

  // The mean of each class's points: where its button jumps to
  const homes = useMemo(() => [0, 1, 2].map((c) => {
    const own = model?.points.filter((p) => p.label === c) ?? [];
    return { x: own.reduce((s, p) => s + p.x, 0) / (own.length || 1), y: own.reduce((s, p) => s + p.y, 0) / (own.length || 1) };
  }), [model]);
  const image = useMemo(() => model && model.decode(z.x, z.y), [model, z]);
  const walk = useMemo(() => {
    if (!model) return null;
    const from = homes[2], a = model.decode(from.x, from.y), b = model.decode(z.x, z.y);
    return Array.from({ length: WALK }, (_, i) => {
      const u = i / (WALK - 1);
      return { latent: model.decode(lerp(from.x, z.x, u), lerp(from.y, z.y, u)), pixels: a.map((v, k) => lerp(v, b[k], u)) };
    });
  }, [model, homes, z]);

  // The whole plane, decoded on a grid
  useEffect(() => {
    const ctx = map.current?.getContext("2d");
    if (!ctx || !model || view !== "images") return;
    const img = ctx.createImageData(TILES * 16, TILES * 16);
    for (let r = 0; r < TILES; r++) for (let c = 0; c < TILES; c++) {
      const step = (2 * R) / TILES, px = model.decode(-R + (c + 0.5) * step, R - (r + 0.5) * step);
      for (let i = 0; i < 256; i++) {
        const at = 4 * ((r * 16 + Math.floor(i / 16)) * TILES * 16 + c * 16 + (i % 16));
        img.data[at] = img.data[at + 1] = img.data[at + 2] = 12 + 243 * px[i];
        img.data[at + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, [model, view]);

  return (
    <Figure
      title={L("title", "A latent space you can walk through")}
      head={<Choice value={view} onChange={setView} options={[["points", L("points", "encoded drawings")], ["images", L("images", "decoded map")]] as const} />}
      controls={
        <Row>
          {names.map((n, c) => <Btn key={c} onClick={() => setZ(homes[c])}><span style={{ color: COLORS[c] }}>●</span> {n}</Btn>)}
          <Readout>z = ({f2(z.x)}, {f2(z.y)})</Readout>
        </Row>
      }
      note={L("note", "Drag the point. Those two numbers are the whole description of the image on the right: a decoder network rebuilds its 256 pixels from them. The dots are 240 drawings after the encoder: similar drawings landed close together, although nobody told the network the classes (the colours were added afterwards). The two strips go from the average star to your point. In the latent space every stop is a drawing, or nearly; mixing pixels gives two ghosts on top of each other. Look between the clusters too: the images there are strange, because no training drawing lives in those places.")}
    >
      <div ref={vis.ref} className="mx-auto max-w-[620px] p-4">
        <div className="grid grid-cols-[1.25fr_1fr] items-center gap-4">
          <div className="relative">
            {view === "images" && <canvas ref={map} width={TILES * 16} height={TILES * 16} className="absolute inset-0 h-full w-full opacity-80" style={{ imageRendering: "pixelated" }} aria-hidden="true" />}
            <svg ref={drag.ref} {...drag.handlers} viewBox={`0 0 ${SIDE} ${SIDE}`} className="relative block h-auto w-full cursor-crosshair rounded-md border border-[var(--border)]"
              role="img" aria-label={L("plane", "the latent plane")}>
              {view === "points" && <>
                <line x1={P.X(0)} x2={P.X(0)} y1={0} y2={SIDE} stroke={C.grid} />
                <line y1={P.Y(0)} y2={P.Y(0)} x1={0} x2={SIDE} stroke={C.grid} />
                {model?.points.map((p, i) => <circle key={i} cx={P.X(p.x)} cy={P.Y(p.y)} r={2.8} fill={COLORS[p.label]} fillOpacity={0.75} />)}
                <T x={SIDE - 5} y={P.Y(0) - 5} anchor="end" size={11}>z₁</T>
                <T x={P.X(0) + 5} y={13} size={11}>z₂</T>
              </>}
              <Handle x={P.X(z.x)} y={P.Y(z.y)} color={C.green} r={6.5} active={drag.dragging !== null} />
            </svg>
          </div>
          <div>
            <Pixels data={image} label={L("decoded", "decoded image")} />
            <p className="mt-1.5 text-center text-[11.5px] text-[var(--text-main)]">{L("decoded", "decoded image")}</p>
          </div>
        </div>
        {(["latent", "pixels"] as const).map((k) => (
          <div key={k} className="mt-3">
            <p className="mb-1 font-mono text-[10.5px] text-[var(--text-muted)]">{k === "latent" ? L("walkLatent", "walking through the latent space") : L("walkPixels", "mixing the pixels")}</p>
            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: WALK }, (_, i) => <Pixels key={i} data={walk && walk[i][k]} label={`${k} ${i + 1}/${WALK}`} />)}
            </div>
          </div>
        ))}
      </div>
      <ModelStatus loaded={loaded} t={t} />
    </Figure>
  );
}
