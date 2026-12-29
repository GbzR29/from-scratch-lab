"use client";

// ── Drag handle ──────────────────────────────────────────────────────────────
// The bar that resizes the panel, or the notes beside the board: by dragging, with the
// arrow keys, or back to the usual size with a double click.

import { useRef, type KeyboardEvent, type PointerEvent } from "react";

export function DragHandle({ axis, className = "", label, hint, percent, onDrag, onStep, onReset }: {
  /** "x" = moved left and right. */
  axis: "x" | "y";
  className?: string;
  label: string;
  hint: string;
  /** Current size, 0 to 100, for screen readers. */
  percent: number;
  /** Pointer position in the window; `end` on release. */
  onDrag: (at: number, end: boolean) => void;
  /** −1 or +1: an arrow key towards the left / top or the right / bottom. */
  onStep: (dir: number) => void;
  onReset: () => void;
}) {
  const from = useRef<number | null>(null);        // where the press was; null when not dragging
  const moved = useRef(false);
  const at = (e: PointerEvent) => (axis === "x" ? e.clientX : e.clientY);

  const release = (e: PointerEvent) => {
    if (from.current === null) return;
    from.current = null;
    if (moved.current) onDrag(at(e), true);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const dir = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
    if (!dir || (axis === "x") !== (e.key === "ArrowLeft" || e.key === "ArrowRight")) return;
    e.preventDefault();
    onStep(dir);
  };

  return (
    <div
      className={`st-drag ${className}`}
      role="separator"
      aria-orientation={axis === "x" ? "vertical" : "horizontal"}
      aria-label={label}
      aria-valuenow={Math.round(percent)}
      aria-valuemin={0}
      aria-valuemax={100}
      title={hint}
      tabIndex={0}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        from.current = at(e);
        moved.current = false;
      }}
      onPointerMove={(e) => {
        if (from.current === null) return;
        if (Math.abs(at(e) - from.current) > 3) moved.current = true;
        if (moved.current) onDrag(at(e), false);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onKeyDown={onKeyDown}
      onDoubleClick={onReset}
    />
  );
}
