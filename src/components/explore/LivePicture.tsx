"use client";

// ── A picture that comes alive ───────────────────────────────────────────────
// A still frame of an experience, which its own engine takes over while the mouse or the
// keyboard is on the link, or, on a touch screen, while it is in the middle of the
// window. Nothing is loaded or drawn before that, and it stops as soon as it is left.
// With reduced motion it stays still. Styles: .xl in src/styles/exploreCard.css.

import "@/styles/exploreCard.css";
import Image, { type ImageProps } from "next/image";
import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import type { ExperienceId } from "@/lib/explore/experiences";

export interface PreviewProps { /** The first frame is drawn. */ onReady: () => void }

const PREVIEWS = {
  chaos: lazy(() => import("./previews/ChaosPreview")),
  random: lazy(() => import("./previews/RandomPreview")),
  deck: lazy(() => import("./previews/DeckPreview")),
  "black-hole": lazy(() => import("./previews/BlackHolePreview")),
  gpu: lazy(() => import("./previews/GpuPreview")),
} satisfies Record<ExperienceId, unknown>;

/** Offline, or without WebGL2: the still frame is enough. */
class Quiet extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

const WAIT = 90;                                // ms: a mouse that only crosses the card starts nothing

export function LivePicture({ id, crowd, ...image }: { id: ExperienceId; crowd?: boolean } & ImageProps) {
  const box = useRef<HTMLSpanElement>(null);
  const [on, setOn] = useState(false), [live, setLive] = useState(false);

  useEffect(() => {
    const el = box.current!, link = el.closest("a") ?? el;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const start = () => { clearTimeout(timer); timer = setTimeout(() => setOn(true), WAIT); };
    const stop = () => { clearTimeout(timer); setOn(false); setLive(false); };
    const enter = (e: PointerEvent) => { if (e.pointerType === "mouse") start(); };
    const focus = () => { if (link.matches(":focus-visible")) start(); };
    link.addEventListener("pointerenter", enter);
    link.addEventListener("pointerleave", stop);
    link.addEventListener("focus", focus);
    link.addEventListener("blur", stop);
    let watch: IntersectionObserver | undefined;
    if (window.matchMedia("(hover: none)").matches) {
      watch = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { rootMargin: "-46% 0px -46% 0px" });
      watch.observe(link);
    } else if (link.matches(":hover")) start();              // the mouse was there before the page was ready
    return () => {
      clearTimeout(timer);
      watch?.disconnect();
      link.removeEventListener("pointerenter", enter);
      link.removeEventListener("pointerleave", stop);
      link.removeEventListener("focus", focus);
      link.removeEventListener("blur", stop);
    };
  }, []);

  const Preview = PREVIEWS[id] as (typeof PREVIEWS)["chaos"];
  return (
    <span className="xl" ref={box} data-live={live || undefined} aria-hidden="true">
      <Image {...image} alt="" />
      {on && <Quiet><Suspense><span className="xl-live"><Preview crowd={crowd} onReady={() => setLive(true)} /></span></Suspense></Quiet>}
    </span>
  );
}
