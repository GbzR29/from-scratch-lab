"use client";

// ── Project download ──────────────────────────────────────────────────────────
// The buttons that download a whole project with the lesson's code (projects/<name>,
// zipped by scripts/pack-projects.mjs) and, with `exe`, the same program already
// built for Windows (scripts/build-exes.mjs). Both files are in public/downloads.
// BuildCommands: how to build and run any of these projects in a terminal.

import { AppWindow, Download } from "lucide-react";
import { CodeBlock } from "@/components/lesson/LessonComponents";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";

const BUTTON = "inline-flex items-center gap-2 rounded-md border border-[var(--primary)] px-5 py-2 text-[14px] font-semibold !no-underline";

export function ProjectDownload({ name, exe = false, t }: { name: string; exe?: boolean; t: TrackTranslations }) {
  return (
    <p className="flex flex-wrap gap-3">
      <a
        href={`/downloads/${name}.zip`}
        download
        className={`${BUTTON} bg-[var(--primary)] !text-[var(--text-inverse)] hover:brightness-105`}
      >
        <Download size={16} aria-hidden="true" />
        {tx(t, "projectDownload", "Download the project (.zip)")}
      </a>
      {exe && (
        <a href={`/downloads/${name}.exe`} download className={`${BUTTON} !text-[var(--primary)] hover:bg-[var(--primary)]/10`}>
          <AppWindow size={16} aria-hidden="true" />
          {tx(t, "projectExe", "Just the program, for Windows (.exe)")}
        </a>
      )}
    </p>
  );
}

export function BuildCommands({ t }: { t: TrackTranslations }) {
  return (
    <CodeBlock lang="bash" filename="terminal" t={t}>{`cmake -S . -B build        # configure: also downloads GLFW and GLM, the first time
cmake --build build        # compile and link

# Run it, from the same folder:
build\\Debug\\app.exe        # Windows, Visual Studio
build\\app.exe              # Windows, MinGW
./build/app                # Linux`}</CodeBlock>
  );
}
