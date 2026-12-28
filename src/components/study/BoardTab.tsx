"use client";

// ── Board ────────────────────────────────────────────────────────────────────
// Sheets to draw on with mouse, finger or pen. The eraser takes whole strokes. The
// sheet after the last used one is always there, blank, so there is no "add sheet".

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight, Eraser, Pen, Redo2, Slash, Trash2, Undo2 } from "lucide-react";
import { useStudyText } from "@/lib/i18n/study/studyTranslations";
import { addPoint, eraseAlong, paint, PEN_COLORS, SHEET_H, SHEET_W } from "@/lib/study/board";
import { withSheet, type Sheet, type Stroke } from "@/lib/study/notebook";
import { download, fileNameOf, useNotePage } from "./useStudy";

type Tool = "pen" | "line" | "eraser";
const WIDTHS = [4, 10];
const ERASER = 14;
const BLANK: Sheet = [];

export function BoardTab({ page, title }: { page: string; title: string }) {
  const text = useStudyText();
  const [{ sheets }, update] = useNotePage(page, title);
  const [index, setIndex] = useState(0);
  const at = Math.min(index, sheets.length);        // another tab may have removed sheets
  return (
    <SheetEditor
      key={at}
      sheet={sheets[at] ?? BLANK}
      onChange={(s) => update((p) => ({ sheets: withSheet(p.sheets, at, s) }))}
      pngName={`${fileNameOf(page)}-${at + 1}.png`}
      pager={
        <div className="st-pager">
          <button type="button" className="st-icon" disabled={at === 0} onClick={() => setIndex(at - 1)} aria-label={text.prevSheet} title={text.prevSheet}><ChevronLeft size={15} /></button>
          <span>{text.sheet.replace("{n}", String(at + 1))}</span>
          <button type="button" className="st-icon" disabled={at >= sheets.length} onClick={() => setIndex(at + 1)} aria-label={text.nextSheet} title={text.nextSheet}><ChevronRight size={15} /></button>
        </div>
      }
    />
  );
}

// ── One sheet ────────────────────────────────────────────────────────────────

function SheetEditor({ sheet, onChange, pngName, pager }: {
  sheet: Sheet;
  onChange: (s: Sheet) => void;
  pngName: string;
  pager: React.ReactNode;
}) {
  const text = useStudyText();
  const [tool, setTool] = useState<Tool>("pen");
  const [color, setColor] = useState(0);
  const [width, setWidth] = useState(WIDTHS[0]);
  const [past, setPast] = useState<Sheet[]>([]);
  const [future, setFuture] = useState<Sheet[]>([]);

  const canvas = useRef<HTMLCanvasElement>(null);
  /** The gesture under way: the stroke being drawn, or what the eraser has left so far. */
  const gesture = useRef<{ id: number; stroke?: Stroke; left?: Sheet; x: number; y: number } | null>(null);
  const penSeen = useRef(false);

  const draw = useCallback(() => {
    const el = canvas.current, ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const w = Math.round(el.clientWidth * devicePixelRatio), h = Math.round(el.clientHeight * devicePixelRatio);
    if (el.width !== w || el.height !== h) { el.width = w; el.height = h; }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.setTransform(w / SHEET_W, 0, 0, h / SHEET_H, 0, 0);
    const g = gesture.current;
    paint(ctx, g?.left ?? (g?.stroke ? [...sheet, g.stroke] : sheet), getComputedStyle(el).color);
  }, [sheet]);

  // Repaint when the sheet, its size or the theme (the ink colour) changes
  useEffect(() => {
    draw();
    const resize = new ResizeObserver(draw);
    if (canvas.current) resize.observe(canvas.current);
    const theme = new MutationObserver(draw);
    theme.observe(document.documentElement, { attributes: true });
    theme.observe(document.body, { attributes: true });
    return () => { resize.disconnect(); theme.disconnect(); };
  }, [draw]);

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

  const pointOf = (e: { clientX: number; clientY: number }) => {
    const r = canvas.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * SHEET_W, ((e.clientY - r.top) / r.height) * SHEET_H] as const;
  };
  const erase = (x: number, y: number) => {
    const g = gesture.current;
    if (!g?.left) return;
    g.left = eraseAlong(g.left, g.x, g.y, x, y, ERASER);
    g.x = x;
    g.y = y;
  };

  const onDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === "pen") penSeen.current = true;
    // With a pen in use, a touch is the hand resting on the screen
    if (gesture.current || e.button !== 0 || (e.pointerType === "touch" && penSeen.current)) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const [x, y] = pointOf(e);
    if (tool === "eraser") {
      gesture.current = { id: e.pointerId, left: sheet, x, y };
      erase(x, y);
    } else {
      const stroke: Stroke = { c: color, w: width, p: [] };
      addPoint(stroke.p, x, y);
      gesture.current = { id: e.pointerId, stroke, x, y };
    }
    draw();
  };
  const onMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const g = gesture.current;
    if (g?.id !== e.pointerId) return;
    const between = e.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const m of between.length ? between : [e.nativeEvent]) {
      const [x, y] = pointOf(m);
      if (g.left) erase(x, y);
      else if (tool === "line") g.stroke!.p = [...g.stroke!.p.slice(0, 2), Math.round(x), Math.round(y)];
      else addPoint(g.stroke!.p, x, y);
    }
    draw();
  };
  const onUp = (e: PointerEvent<HTMLCanvasElement>) => {
    const g = gesture.current;
    if (g?.id !== e.pointerId) return;
    gesture.current = null;
    if (g.stroke) commit([...sheet, g.stroke]);
    else if (g.left && g.left.length !== sheet.length) commit(g.left);
  };
  const onCancel = (e: PointerEvent<HTMLCanvasElement>) => {
    if (gesture.current?.id !== e.pointerId) return;
    gesture.current = null;
    draw();
  };

  const savePng = () => {
    const out = document.createElement("canvas");
    out.width = SHEET_W * 2;
    out.height = SHEET_H * 2;
    const ctx = out.getContext("2d");
    if (!ctx) return;
    ctx.scale(2, 2);
    ctx.fillStyle = "#f7f6f0";                      // always on paper, so it prints well
    ctx.fillRect(0, 0, SHEET_W, SHEET_H);
    paint(ctx, sheet, "#14304d");
    out.toBlob((blob) => { if (blob) download(pngName, blob); }, "image/png");
  };

  const icon = (label: string, child: React.ReactNode, onClick: () => void, more: { pressed?: boolean; disabled?: boolean } = {}) => (
    <button type="button" className="st-icon" aria-label={label} title={label} aria-pressed={more.pressed} disabled={more.disabled} onClick={onClick}>{child}</button>
  );

  return (
    <div className="st-board" onKeyDown={(e) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === "z") { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
      if (k === "y") { e.preventDefault(); redo(); }
    }}>
      <div className="st-tools">
        <div role="group">
          {icon(text.pen, <Pen size={15} />, () => setTool("pen"), { pressed: tool === "pen" })}
          {icon(text.line, <Slash size={15} />, () => setTool("line"), { pressed: tool === "line" })}
          {icon(text.eraser, <Eraser size={15} />, () => setTool("eraser"), { pressed: tool === "eraser" })}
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
              onClick={() => { setColor(i); if (tool === "eraser") setTool("pen"); }}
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
        role="img"
        aria-label={text.canvas}
        data-tool={tool}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onCancel}
      />

      <div className="st-row">
        {pager}
        <button type="button" className="st-link" disabled={!sheet.length} onClick={savePng}>{text.png}</button>
      </div>
    </div>
  );
}
