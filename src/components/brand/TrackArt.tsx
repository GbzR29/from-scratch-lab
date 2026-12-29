// ── Track engraving ─────────────────────────────────────────────────────────
// The ink drawing of a track on its tint (src/lib/tracks/art.ts), on the home page
// cards and the track page. The files are ink on white; theme.css (.ink-art) lets
// the paper show through and turns the ink light in the dark theme.

import Image from "next/image";
import type { CSSProperties } from "react";
import { TRACK_ART } from "@/lib/tracks/art";

export function TrackArt({ id, className = "" }: { id: string; className?: string }) {
  const art = TRACK_ART[id];
  if (!art) return null;
  return (
    <span className={`track-art ${className}`} style={{ "--tint": art.tint } as CSSProperties} data-green={art.green} aria-hidden="true">
      <Image className="ink-art" src={`/home/${id}.webp`} alt="" width={600} height={400} sizes="260px" />
    </span>
  );
}
