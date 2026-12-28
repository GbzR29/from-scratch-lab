"use client";

// ── Report an error: the button ───────────────────────────────────────────────
// Opens a window (ReportDialog, downloaded on the first click) where the reader
// writes what is wrong; it is sent as a GitHub issue by /api/report.

import { lazy, Suspense, useState } from "react";
import { Flag } from "lucide-react";
import type { ReportPage } from "@/lib/report/issue";

const ReportDialog = lazy(() => import("./ReportDialog"));

export function ReportLink({ page, className = "" }: { page: ReportPage; className?: string }) {
  // Counts the openings: the window stays mounted afterwards, so closing it keeps what was written
  const [opened, setOpened] = useState(0);
  return (
    <div className={`flex font-mono text-[12px] text-[var(--text-muted)] ${className}`}>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpened((n) => n + 1)}
        className="inline-flex items-center gap-1.5 underline-offset-4 hover:text-[var(--primary)] hover:underline"
      >
        <Flag size={13} aria-hidden="true" />
        {page.lang === "pt" ? "Reportar um erro" : "Report an error"}
      </button>
      {opened > 0 && <Suspense fallback={null}><ReportDialog key={page.place} page={page} opened={opened} /></Suspense>}
    </div>
  );
}
