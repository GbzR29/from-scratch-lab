"use client";

// Shared pieces of the Generative AI figures: a pixel image on a canvas and the
// download of a model's weights, once per page, when its figure comes near.

import { useEffect, useRef, useState } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { C, Btn } from "@/components/lesson/kit/figure";

/** 0…1 pixels, grey (n·rows values) or RGB (n·rows·3), drawn with hard edges. Square unless `rows` says otherwise. */
export function Pixels({ data, n = 16, rows = n, label, className = "w-full" }: {
  data: Float32Array | null; n?: number; rows?: number; label: string; className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    const img = ctx.createImageData(n, rows), rgb = data?.length === n * rows * 3;
    for (let i = 0; i < n * rows; i++) {
      for (let c = 0; c < 3; c++) img.data[4 * i + c] = data ? 12 + 243 * Math.max(0, Math.min(1, data[rgb ? 3 * i + c : i])) : 24;
      img.data[4 * i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }, [data, n, rows]);
  return (
    <canvas ref={ref} width={n} height={rows} role="img" aria-label={label}
      className={`${className} block rounded-md border border-[var(--border)]`} style={{ imageRendering: "pixelated", aspectRatio: `${n} / ${rows}` }} />
  );
}

/** Noisy values for the screen: pure noise spans about −1.5…1.5, a clean image 0…1. */
export const forScreen = (x: Float32Array, a: number, s: number) => x.map((v) => (v + 1.5 * s) / (a + 3 * s));

export type Loaded<M> = { model: M | null; failed: boolean; retry: () => void };

const cache = new Map<string, Promise<unknown>>();

/** The model at url, fetched once per page. Each result remembers its url, so switching url (another model) loads that one. */
export function useModel<M>(url: string, read: (buf: ArrayBuffer) => M, near: boolean): Loaded<M> {
  const [got, setGot] = useState<{ url: string; model: M } | null>(null);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const readRef = useRef(read);
  const model = got?.url === url ? got.model : null;
  useEffect(() => {
    if (!near || model) return;
    let alive = true;
    let p = cache.get(url) as Promise<M> | undefined;
    if (!p) {
      p = fetch(url).then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.arrayBuffer();
      }).then(readRef.current);
      cache.set(url, p);
      p.catch(() => cache.delete(url));
    }
    p.then((m) => { if (alive) setGot({ url, model: m }); }, () => { if (alive) setFailedUrl(url); });
    return () => { alive = false; };
  }, [url, near, model, attempt]);
  return { model, failed: failedUrl === url, retry: () => { setFailedUrl(null); setAttempt((n) => n + 1); } };
}

export const ICONS_URL = "/models/diffusion-16.bin";
export const PROMPT_URL = "/models/prompt-lab.bin";
export const LATENT_URL = "/models/latent-map.bin";
export const SCENE_URL = "/models/composition.bin";

/** The line shown while the weights are on their way, or did not arrive. */
export function ModelStatus({ loaded, t }: { loaded: Loaded<unknown>; t?: TrackTranslations }) {
  if (loaded.model) return null;
  return (
    <p role="status" className="px-4 pb-3 text-center text-[11px] font-mono" style={{ color: loaded.failed ? C.red : C.muted }}>
      {loaded.failed ? tx(t, "figGen_failed", "The model could not be downloaded.") : tx(t, "figGen_loading", "loading the model…")}{" "}
      {loaded.failed && <Btn onClick={loaded.retry}>{tx(t, "figGen_retry", "try again")}</Btn>}
    </p>
  );
}

/** The class names of the icon model, in the page's language. */
export const iconNames = (t?: TrackTranslations) => [
  tx(t, "figGen_moon", "moon"), tx(t, "figGen_planet", "planet"), tx(t, "figGen_star", "star"),
];

export const oneHot = (c: number) => Float32Array.from({ length: 3 }, (_, i) => (i === c ? 1 : 0));
