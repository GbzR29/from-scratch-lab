"use client";

// ── Hero figure frame ───────────────────────────────────────────────────────
// What every home-page hero figure shares: the card (head with a caption,
// the hint and the figure's number), the 440 × 320 stage (a gridded SVG, or a WebGL
// scene through GLStage.tsx), and a foot with one slider and the formula it drives. useHeroClock runs a figure's animation
// only while it is on screen, and not at all when the reader prefers reduced
// motion. Styles: .hm-figure … in src/styles/home.css.

import { useEffect, useRef, type ReactNode, type RefObject } from "react";

export type Strings = Record<string, string | undefined>;

/** What the hero picker hands every figure. */
export type HeroProps = {
  ui: Strings;
  /** Locale-aware number with d decimals. */
  num: (v: number, d: number) => string;
  /** Shows the next figure of the deck. */
  onNext: () => void;
  /** The number in the head: "3/15", its place in the deck. */
  figNo: string;
};

/** Font shorthands for SVG text in the drawings. */
export const SERIF = '"Times New Roman", serif';
export const MONO = "var(--font-dm-mono), monospace";

/**
 * Calls tick(dt) every frame while the element is on screen. dt is in seconds,
 * capped at 0.05 s so a background tab does not jump. `always` also runs it under
 * reduced motion: for a picture that only gets sharper, not one that moves.
 */
export function useHeroClock(ref: RefObject<HTMLElement | null>, tick: (dt: number) => void, always = false) {
  const tickRef = useRef(tick);
  useEffect(() => { tickRef.current = tick; });
  useEffect(() => {
    const el = ref.current;
    if (!el || (!always && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    let raf = 0, last = 0;
    const loop = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      tickRef.current(dt);
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      last = 0;
      if (entry.isIntersecting) raf = requestAnimationFrame(loop);
    });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [ref, always]);
}

export function HeroFrame({ figRef, ui, onNext, figNo, caption, aria, slider, formula, stage, paper, children }: {
  figRef: RefObject<HTMLElement | null>;
  ui: Strings;
  onNext: () => void;
  figNo: string;
  caption: string;
  aria: string;
  /** The one control: label, shown value and the range input. */
  slider: { label: string; value: ReactNode; min: number; max: number; step: number; at: number; set: (v: number) => void };
  formula: ReactNode;
  /** A stage of its own (GLStage) in place of the SVG that holds `children`. */
  stage?: ReactNode;
  /** That stage is drawn on the page's paper, not on the dark of a WebGL scene. */
  paper?: boolean;
  children?: ReactNode;
}) {
  return (
    <figure className="hm-figure" ref={figRef}>
      <div className="hm-fig-head">
        <b>{caption}</b>
        <span className="hm-fig-hint">{ui.homeFigHint ?? "move it"}</span>
        <span className="hm-fig-no">{figNo}</span>
        <button type="button" className="hm-fig-next" onClick={onNext} aria-label={ui.homeFigNextAria ?? "Show another figure"}>
          {ui.homeFigNext ?? "another"} →
        </button>
      </div>
      {stage ? <div className={paper ? "hm-fig-gl paper" : "hm-fig-gl"} role="img" aria-label={aria}>{stage}</div> : (
        <svg className="hm-fig-stage" viewBox="0 0 440 320" role="img" aria-label={aria}>
          {children}
        </svg>
      )}
      <div className="hm-fig-foot">
        <label>
          <span>{slider.label}<b>{slider.value}</b></span>
          <input type="range" min={slider.min} max={slider.max} step={slider.step} value={slider.at}
            onChange={(e) => slider.set(Number(e.target.value))} />
        </label>
        <div className="hm-fig-formula">{formula}</div>
      </div>
    </figure>
  );
}
