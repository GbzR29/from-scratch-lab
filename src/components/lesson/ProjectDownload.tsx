"use client";

// ── Project download ──────────────────────────────────────────────────────────
// The button that downloads a whole project (projects/<name>, zipped by
// scripts/pack-projects.mjs into public/downloads) with the lesson's code.

import { Download } from "lucide-react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";

export function ProjectDownload({ name, t }: { name: string; t: TrackTranslations }) {
  return (
    <p>
      <a
        href={`/downloads/${name}.zip`}
        download
        className="inline-flex items-center gap-2 rounded-md bg-[var(--primary)] px-5 py-2 text-[14px] font-semibold !text-[var(--text-inverse)] !no-underline hover:brightness-105"
      >
        <Download size={16} aria-hidden="true" />
        {tx(t, "projectDownload", "Download the project (.zip)")}
      </a>
    </p>
  );
}
