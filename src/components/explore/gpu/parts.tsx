"use client";

// ── Pieces of the panel ──────────────────────────────────────────────────────

import type { ReactNode } from "react";

/** A labelled slider with its value. */
export function Range({ label, value, min, max, step, show, onChange }: {
  label: string; value: number; min: number; max: number; step: number; show: string; onChange: (x: number) => void;
}) {
  return (
    <label className="gp-range">
      <span>{label}</span><output>{show}</output>
      <input type="range" min={min} max={max} step={step} value={value} aria-valuetext={show} onChange={(e) => onChange(Number(e.target.value))}
        style={{ "--at": `${(100 * (value - min)) / (max - min)}%` } as React.CSSProperties} />
    </label>
  );
}

/** One of a few. */
export function Choice<T extends string | number | boolean>({ label, options, value, onChange }: {
  label: string; options: [T, string][]; value: T | null; onChange: (x: T) => void;
}) {
  return (
    <div className="gp-choice" role="group" aria-label={label}>
      <span>{label}</span>
      <div>{options.map(([x, name]) => <button key={String(x)} type="button" aria-pressed={x === value} onClick={() => onChange(x)}>{name}</button>)}</div>
    </div>
  );
}

/** Code from lib/gpu/code.ts: ‹marked› values stand out, comments step back. */
export function Code({ label, children }: { label: string; children: string }) {
  const parts: ReactNode[] = children.split(/(‹[^›]*›|\/\/.*)/).map((s, k) =>
    s.startsWith("‹") ? <b key={k}>{s.slice(1, -1)}</b> : s.startsWith("//") ? <i key={k}>{s}</i> : s);
  return <pre className="gp-code" tabIndex={0} role="region" aria-label={label}>{parts}</pre>;
}

export const Swatch = ({ color }: { color: readonly number[] }) => (
  <i className="gp-swatch" aria-hidden="true" style={{ background: `rgb(${[0, 1, 2].map((k) => Math.round(255 * Math.max(0, Math.min(1, color[k] || 0)))).join(" ")})` }} />
);
