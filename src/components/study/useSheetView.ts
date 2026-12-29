"use client";

// ── The canvas of a sheet: painting, moving and zooming ──────────────────────
// Until the reader moves the paper, the whole sheet stays in view at any panel size;
// after that, a change of size keeps the middle where it was.

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { paint } from "@/lib/study/board";
import type { Sheet, Stroke } from "@/lib/study/notebook";
import { dotGap, fitView, panBy, zoomAt, type View } from "@/lib/study/view";

/** `showing` gives what to paint now: the sheet, or the gesture under way. */
export function useSheetView(sheet: Sheet, showing: () => { sheet: Sheet; stroke?: Stroke }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const view = useRef<View>({ x: 0, y: 0, k: 1 });
  const size = useRef({ w: 0, h: 0 });
  const moved = useRef(false);
  const [zoom, setZoom] = useState(1);
  /** The finished strokes as last painted, so a stroke under way repaints only itself. */
  const base = useRef<{ image: HTMLCanvasElement; sheet: Sheet; key: string } | null>(null);

  const latest = useRef({ sheet, showing });
  useLayoutEffect(() => { latest.current = { sheet, showing }; });

  const draw = useCallback(() => {
    const el = canvas.current, ctx = el?.getContext("2d");
    if (!el || !ctx || !el.clientWidth || !el.clientHeight) return;
    const { clientWidth: cw, clientHeight: ch } = el;
    const was = size.current;
    if (was.w !== cw || was.h !== ch) {
      view.current = moved.current ? panBy(view.current, (cw - was.w) / 2, (ch - was.h) / 2) : fitView(cw, ch, latest.current.sheet);
      size.current = { w: cw, h: ch };
    }
    const { x, y, k } = view.current;
    setZoom(k);

    const w = Math.round(cw * devicePixelRatio), h = Math.round(ch * devicePixelRatio);
    if (el.width !== w || el.height !== h) { el.width = w; el.height = h; }
    const scale = w / cw;
    const ink = getComputedStyle(el).color;
    const place = (c: CanvasRenderingContext2D) => {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, w, h);
      c.setTransform(k * scale, 0, 0, k * scale, -x * k * scale, -y * k * scale);
    };

    const now = latest.current.showing();
    if (now.stroke) {
      const key = [x, y, k, w, h, ink].join();
      if (base.current?.sheet !== now.sheet || base.current.key !== key) {
        const image = base.current?.image ?? document.createElement("canvas");
        image.width = w;
        image.height = h;
        const c = image.getContext("2d")!;
        place(c);
        paint(c, now.sheet, ink);
        base.current = { image, sheet: now.sheet, key };
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(base.current.image, 0, 0);
      ctx.setTransform(k * scale, 0, 0, k * scale, -x * k * scale, -y * k * scale);
      paint(ctx, [now.stroke], ink);
    } else {
      place(ctx);
      paint(ctx, now.sheet, ink);
    }

    // The dots of the paper move with it
    const gap = dotGap(k);
    el.style.backgroundSize = `${gap}px ${gap}px`;
    el.style.backgroundPosition = `${-x * k - gap / 2}px ${-y * k - gap / 2}px`;
  }, []);

  useEffect(draw, [draw, sheet]);

  // Repaint when the size or the theme (the ink colour) changes
  useEffect(() => {
    const resize = new ResizeObserver(draw);
    if (canvas.current) resize.observe(canvas.current);
    const theme = new MutationObserver(draw);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    theme.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    return () => { resize.disconnect(); theme.disconnect(); };
  }, [draw]);

  const look = useCallback((next: View) => { view.current = next; moved.current = true; draw(); }, [draw]);
  const fit = useCallback(() => {
    view.current = fitView(size.current.w, size.current.h, latest.current.sheet);
    moved.current = false;
    draw();
  }, [draw]);
  const zoomBy = (factor: number) => look(zoomAt(view.current, size.current.w / 2, size.current.h / 2, factor));

  // Wheel: moves; with Ctrl (or a pinch on a touchpad), zooms at the pointer. React's
  // onWheel cannot stop the browser from zooming the page, hence the listener by hand.
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : 1;
      if (e.ctrlKey || e.metaKey) {
        const r = el.getBoundingClientRect();
        const step = Math.max(-40, Math.min(40, e.deltaY * unit));
        look(zoomAt(view.current, e.clientX - r.left - el.clientLeft, e.clientY - r.top - el.clientTop, Math.exp(-step * 0.006)));
      } else {
        const sideways = e.shiftKey && !e.deltaX;
        look(panBy(view.current, -(sideways ? e.deltaY : e.deltaX) * unit, sideways ? 0 : -e.deltaY * unit));
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [look]);

  return { canvas, view, zoom, draw, look, fit, zoomBy };
}
