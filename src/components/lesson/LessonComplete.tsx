"use client";

// ── End of lesson: finished or not ───────────────────────────────────────────
// Sits under the chapter body. Reaching it finishes the lesson; the button
// finishes it by hand or takes it back to "started". Mount it with
// key={chapterId}, so "taken back" is forgotten when another chapter opens.

import { useEffect, useRef } from "react";

interface Labels {
  mark: string;   // "Mark as complete"
  done: string;   // "Lesson complete"
  undo: string;   // "mark as not done"
}

export function LessonComplete({ done, onChange, ready, stepped, labels }: {
  done: boolean;
  onChange: (on: boolean) => void;
  /** The chapter body has loaded (before that, the end of the page is on screen at once). */
  ready: boolean;
  /** Focus mode: the reader got here step by step, so no scrolling is needed. */
  stepped: boolean;
  labels: Labels;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const takenBack = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || done || !ready) return;
    const io = new IntersectionObserver(([e]) => {
      // A lesson only counts as read once the reader has scrolled through it
      const scrolled = stepped || window.scrollY > window.innerHeight;
      if (e.isIntersecting && scrolled && !takenBack.current) onChange(true);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [done, ready, stepped, onChange]);

  const toggle = () => {
    takenBack.current = done;
    onChange(!done);
  };

  return (
    <div ref={ref} className="mt-16 flex flex-wrap items-center gap-3 font-mono text-[12px] text-[var(--text-muted)]">
      {done ? (
        <>
          <span className="text-[var(--primary)]">✓ {labels.done}</span>
          <button type="button" onClick={toggle} className="underline underline-offset-2 hover:text-[var(--text-main)]">
            {labels.undo}
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={toggle}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-3 py-1.5 transition-colors hover:border-[var(--primary)] hover:text-[var(--primary)]"
        >
          ✓ {labels.mark}
        </button>
      )}
    </div>
  );
}
