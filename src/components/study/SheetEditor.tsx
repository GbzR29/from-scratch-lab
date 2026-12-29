"use client";

// ── One sheet of the board ───────────────────────────────────────────────────
// Drawn on with mouse, finger or pen; the eraser takes whole strokes. The paper has no
// edges: the hand, Space, the wheel or two fingers move it, and it zooms (useSheetView).

import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { Eraser, Hand, Maximize, Minus, Pen, Plus, Redo2, Slash, Trash2, Undo2 } from "lucide-react";
import { useStudyText } from "@/lib/i18n/study/studyTranslations";
import { addPoint, eraseAlong, PEN_COLORS, roundPoint } from "@/lib/study/board";
import type { Sheet, Stroke } from "@/lib/study/notebook";
import { panBy, zoomAt } from "@/lib/study/view";
import { savePng } from "./sheetPng";
import { useSheetView } from "./useSheetView";

type Tool = "pen" | "line" | "eraser" | "hand";
const WIDTHS = [4, 10];
/** Eraser radius in sheet units, and the least it takes on screen in pixels. */
const ERASER = 14;
const ERASER_PX = 9;
/** A second finger this soon after the first means moving the sheet, not drawing. */
const PINCH_MS = 250;

/** What the pointer is doing: a stroke, an eraser (and what it has left so far), or moving the paper. */
type Gesture =
  | { kind: "stroke"; id: number; at: number; stroke: Stroke }
  | { kind: "erase"; id: number; at: number; left: Sheet; x: number; y: number }
  | { kind: "pan"; id: number; at: number; px: number; py: number }
  | { kind: "pinch"; id: number; at: number };

export function SheetEditor({ sheet, onChange, pngName, pager }: {
  sheet: Sheet;
  onChange: (s: Sheet) => void;
  pngName: string;
  pager: ReactNode;
}) {
  const text = useStudyText();
  const [tool, setTool] = useState<Tool>("pen");
  const [color, setColor] = useState(0);
  const [width, setWidth] = useState(WIDTHS[0]);
  const [past, setPast] = useState<Sheet[]>([]);
  const [future, setFuture] = useState<Sheet[]>([]);
  const [space, setSpace] = useState(false);        // Space held: the hand, for a moment

  const gesture = useRef<Gesture | null>(null);
  const touches = useRef(new Map<number, readonly [number, number]>());
  const penSeen = useRef(false);

  const { canvas, view, zoom, draw, look, fit, zoomBy } = useSheetView(sheet, () => {
    const g = gesture.current;
    return g?.kind === "erase" ? { sheet: g.left } : g?.kind === "stroke" ? { sheet, stroke: g.stroke } : { sheet };
  });

  // ── Changes ────────────────────────────────────────────────────────────────

  const commit = (next: Sheet) => {
    setPast((p) => [...p, sheet].slice(-100));
    setFuture([]);
    onChange(next);
  };
  const undo = () => {
    if (!past.length) return;
    setFuture([sheet, ...future]);
    setPast(past.slice(0, -1));
    onChange(past[past.length - 1]);
  };
  const redo = () => {
    if (!future.length) return;
    setPast([...past, sheet]);
    setFuture(future.slice(1));
    onChange(future[0]);
  };

  // ── Pointer ────────────────────────────────────────────────────────────────

  const pixelOf = (e: { clientX: number; clientY: number }) => {
    const el = canvas.current!, r = el.getBoundingClientRect();
    return [e.clientX - r.left - el.clientLeft, e.clientY - r.top - el.clientTop] as const;
  };
  const unitOf = ([px, py]: readonly [number, number]) => {
    const { x, y, k } = view.current;
    return [px / k + x, py / k + y] as const;
  };
  /** Points and pen get finer when zoomed in, so small writing keeps its shape. */
  const finer = () => Math.max(1, view.current.k);
  const erase = (g: Gesture & { kind: "erase" }, x: number, y: number) => {
    g.left = eraseAlong(g.left, g.x, g.y, x, y, Math.max(ERASER / finer(), ERASER_PX / view.current.k));
    g.x = x;
    g.y = y;
  };

  const onDown = (e: PointerEvent<HTMLCanvasElement>) => {
    const px = pixelOf(e), g = gesture.current, now = performance.now();
    if (e.pointerType === "pen") penSeen.current = true;
    if (e.pointerType === "touch") {
      touches.current.set(e.pointerId, px);
      e.currentTarget.setPointerCapture(e.pointerId);
      if (touches.current.size === 2 && (!g || (touches.current.has(g.id) && (g.kind === "pan" || now - g.at < PINCH_MS)))) {
        gesture.current = { kind: "pinch", id: e.pointerId, at: now };
        draw();
        return;
      }
      if (penSeen.current) return;                  // with a pen in use, it is the hand resting on the screen
    }
    if (g || e.button > 1) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const own = { id: e.pointerId, at: now };
    const [x, y] = unitOf(px);
    if (e.button === 1 || space || tool === "hand") {
      gesture.current = { kind: "pan", ...own, px: px[0], py: px[1] };
    } else if (tool === "eraser") {
      const next: Gesture = { kind: "erase", ...own, left: sheet, x, y };
      gesture.current = next;
      erase(next, x, y);
    } else {
      const stroke: Stroke = { c: color, w: Math.round((width / finer()) * 10) / 10, p: [] };
      addPoint(stroke.p, x, y, 3 / finer());
      gesture.current = { kind: "stroke", ...own, stroke };
    }
    draw();
  };

  const pinch = (id: number, to: readonly [number, number]) => {
    const [one, two] = [...touches.current.keys()];
    if (id !== one && id !== two) return;
    const a = touches.current.get(one)!, b = touches.current.get(two)!;
    touches.current.set(id, to);
    const c = touches.current.get(one)!, d = touches.current.get(two)!;
    const mid = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2];
    const moved = panBy(view.current, mid[0] - (a[0] + b[0]) / 2, mid[1] - (a[1] + b[1]) / 2);
    const before = Math.hypot(a[0] - b[0], a[1] - b[1]), after = Math.hypot(c[0] - d[0], c[1] - d[1]);
    look(zoomAt(moved, mid[0], mid[1], after / Math.max(1, before)));
  };

  const onMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const g = gesture.current, px = pixelOf(e);
    if (g?.kind === "pinch") { if (touches.current.has(e.pointerId)) pinch(e.pointerId, px); return; }
    if (touches.current.has(e.pointerId)) touches.current.set(e.pointerId, px);
    if (!g || g.id !== e.pointerId) return;
    if (g.kind === "pan") {
      look(panBy(view.current, px[0] - g.px, px[1] - g.py));
      [g.px, g.py] = px;
      return;
    }
    const between = e.nativeEvent.getCoalescedEvents?.() ?? [];
    const min = 3 / finer();
    for (const m of between.length ? between : [e.nativeEvent]) {
      const [x, y] = unitOf(pixelOf(m));
      if (g.kind === "erase") erase(g, x, y);
      else if (tool === "line") g.stroke.p = [...g.stroke.p.slice(0, 2), roundPoint(x, min), roundPoint(y, min)];
      else addPoint(g.stroke.p, x, y, min);
    }
    draw();
  };

  const finish = (e: PointerEvent<HTMLCanvasElement>, keep: boolean) => {
    touches.current.delete(e.pointerId);
    const g = gesture.current;
    if (g?.kind === "pinch" ? touches.current.size > 1 : g?.id !== e.pointerId) return;
    gesture.current = null;
    if (keep && g?.kind === "stroke") commit([...sheet, g.stroke]);
    else if (keep && g?.kind === "erase" && g.left.length !== sheet.length) commit(g.left);
    else draw();
  };

  // ── Keyboard ───────────────────────────────────────────────────────────────

  const onKeyDown = (e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && !e.altKey) {
      const k = e.key.toLowerCase();
      if (k === "z") { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
      if (k === "y") { e.preventDefault(); redo(); }
      return;
    }
    if (e.target !== canvas.current || e.altKey) return;
    const arrow = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key];
    if (e.key === " ") setSpace(true);
    else if (arrow) look(panBy(view.current, arrow[0], arrow[1]));
    else if (e.key === "+" || e.key === "=") zoomBy(1.25);
    else if (e.key === "-") zoomBy(0.8);
    else if (e.key === "0") fit();
    else return;
    e.preventDefault();
  };

  const icon = (label: string, child: ReactNode, onClick: () => void, more: { pressed?: boolean; disabled?: boolean; hint?: string } = {}) => (
    <button type="button" className="st-icon" aria-label={label} title={more.hint ?? label} aria-pressed={more.pressed} disabled={more.disabled} onClick={onClick}>{child}</button>
  );

  return (
    <div className="st-board" onKeyDown={onKeyDown} onKeyUp={(e) => { if (e.key === " ") setSpace(false); }}>
      <div className="st-tools">
        <div role="group">
          {icon(text.pen, <Pen size={15} />, () => setTool("pen"), { pressed: tool === "pen" })}
          {icon(text.line, <Slash size={15} />, () => setTool("line"), { pressed: tool === "line" })}
          {icon(text.eraser, <Eraser size={15} />, () => setTool("eraser"), { pressed: tool === "eraser" })}
          {icon(text.hand, <Hand size={15} />, () => setTool("hand"), { pressed: tool === "hand", hint: text.handHint })}
        </div>
        <div role="group">
          {["var(--text-main)", ...PEN_COLORS].map((c, i) => (
            <button
              key={c}
              type="button"
              className="st-color"
              style={{ color: c }}
              aria-label={i ? text.color.replace("{n}", String(i + 1)) : text.colorInk}
              aria-pressed={color === i}
              onClick={() => { setColor(i); if (tool === "eraser" || tool === "hand") setTool("pen"); }}
            />
          ))}
        </div>
        <div role="group">
          {WIDTHS.map((w, i) => (
            <button key={w} type="button" className="st-width" aria-label={i ? text.thick : text.thin} title={i ? text.thick : text.thin} aria-pressed={width === w} onClick={() => setWidth(w)}>
              <i style={{ height: w / 2 }} />
            </button>
          ))}
        </div>
        <div role="group">
          {icon(text.undo, <Undo2 size={15} />, undo, { disabled: !past.length })}
          {icon(text.redo, <Redo2 size={15} />, redo, { disabled: !future.length })}
          {icon(text.clear, <Trash2 size={15} />, () => commit([]), { disabled: !sheet.length })}
        </div>
      </div>

      <canvas
        ref={canvas}
        className="st-canvas"
        tabIndex={0}
        role="img"
        aria-label={text.canvas}
        data-tool={space ? "hand" : tool}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={(e) => finish(e, true)}
        onPointerCancel={(e) => finish(e, false)}
        onMouseDown={(e) => { if (e.button === 1) e.preventDefault(); }}   // no autoscroll circle
        onBlur={() => setSpace(false)}
      />

      <div className="st-row">
        {pager}
        <div className="st-zoom">
          {icon(text.zoomOut, <Minus size={15} />, () => zoomBy(0.8))}
          <span>{Math.round(zoom * 100)}%</span>
          {icon(text.zoomIn, <Plus size={15} />, () => zoomBy(1.25))}
          {icon(text.fit, <Maximize size={15} />, fit)}
        </div>
        <button type="button" className="st-link" disabled={!sheet.length} onClick={() => savePng(sheet, pngName)}>{text.png}</button>
      </div>
    </div>
  );
}
