"use client";

// ── Track catalog ───────────────────────────────────────────────────────────
// Every track as a card with its engraving, in the order of lib/tracks/art.ts, with
// filters for area, level and saved ones. Progress comes from the parent (localStorage).
// Styles: .hm-track in home.css.

import Link from "next/link";
import { useState } from "react";
import { getTrack } from "@/lib/tracks";
import { TRACK_AREAS, TRACK_CATALOG, type TrackArea, type TrackInfo } from "@/lib/tracks/catalog";
import { TRACK_ART } from "@/lib/tracks/art";
import { trackName } from "@/lib/tracks/crumbs";
import { trackHref, type UrlLang } from "@/lib/tracks/urls";
import { TrackArt } from "@/components/brand/TrackArt";
import { SaveButton } from "@/components/study/SaveButton";
import { useSaved } from "@/components/study/useStudy";
import { isSaved } from "@/lib/study/saved";

type Strings = Record<string, string | undefined>;
type Level = "all" | "beginner" | "intermediate" | "advanced";

const fill = (s: string, values: Record<string, number | string>) =>
  s.replace(/\{(\w+)\}/g, (m, k) => (k in values ? String(values[k]) : m));

/** A "beginner → advanced" track shows under every level. */
function matchesLevel(info: TrackInfo, level: Level) {
  if (level === "all" || info.levelKey === "begAdv") return true;
  return info.levelKey === level;
}

const shown = Object.keys(TRACK_ART);
/** The catalog in the page's order; a track without an engraving goes last. */
const TRACKS = [...TRACK_CATALOG].sort((a, b) => (shown.indexOf(a.id) + 1 || 99) - (shown.indexOf(b.id) + 1 || 99));

// ── One track ────────────────────────────────────────────────────────────────

/** visited = lessons opened (shows "Continue"), done = lessons finished (the bar and the count). */
function TrackCard({ info, t, visited, done, lang }: { info: TrackInfo; t: Strings; visited: number; done: number; lang: UrlLang }) {
  const lessons = getTrack(info.path)?.chapters.length ?? 0;
  const level = t[info.levelKey] ?? info.levelFallback;
  const name = trackName(t, info.path);

  return (
    <article className={lessons ? "hm-track" : "hm-track soon"}>
      <TrackArt id={info.id} />
      {lessons > 0 && <SaveButton page={`/${info.path}`} title={name} />}
      <div className="hm-track-body">
        <h3>{lessons ? <Link href={trackHref(info.path, lang)}>{name}</Link> : name}</h3>
        <p>{t[`trackShort_${info.id}`] ?? t[info.descKey] ?? info.descFallback}</p>
        <div className="hm-track-meta">
          {!lessons ? <span>{t.learnSoon ?? "coming soon"}</span> : visited > 0 ? (
            <>
              <b>{t.homeContinue ?? "Continue"} →</b>
              <span>{fill(t.homeOfN ?? "{n} of {total}", { n: done, total: lessons })}</span>
            </>
          ) : (
            <>
              <span>{fill(t.learnLessonsN ?? "{n} lessons", { n: lessons })}</span>
              <span>{level}</span>
            </>
          )}
        </div>
        {done > 0 && <div className="hm-prog" aria-hidden="true"><i style={{ width: `${Math.round((done / lessons) * 100)}%` }} /></div>}
      </div>
    </article>
  );
}

// ── Catalog ──────────────────────────────────────────────────────────────────

export default function TrackCatalog({ t, visited, done, lang }: { t: Strings; visited: Record<string, number>; done: Record<string, number>; lang: UrlLang }) {
  const [picked, setArea] = useState<TrackArea | "all" | "saved">("all");
  const [saved] = useSaved();
  const savedCount = TRACKS.filter((info) => isSaved(saved, `/${info.path}`)).length;
  const area = picked === "saved" && !savedCount ? "all" : picked;   // the last one was just removed
  const [level, setLevel] = useState<Level>("all");
  const levels: [Level, string][] = [
    ["all", t.homeLevelAll ?? "all"],
    ["beginner", t.homeLevelBeginner ?? "to start"],
    ["intermediate", t.homeLevelIntermediate ?? "intermediate"],
    ["advanced", t.homeLevelAdvanced ?? "advanced"],
  ];

  const inArea = (info: TrackInfo) => area === "all" || (area === "saved" ? isSaved(saved, `/${info.path}`) : info.area === area);
  const tracks = TRACKS.filter((info) => inArea(info) && matchesLevel(info, level));

  return (
    <>
      <div className="hm-sec-head">
        <h2>{t.homeTracksTitle ?? "Study tracks"}</h2>
        <div className="hm-filters">
        <div className="hm-chips" role="group" aria-label={t.learnTracks ?? "Tracks"}>
          <button type="button" aria-pressed={area === "all"} onClick={() => setArea("all")}>{t.homeAreaAll ?? "All"}</button>
          {TRACK_AREAS.map((a) => (
            <button key={a} type="button" aria-pressed={area === a} onClick={() => setArea(a)}>{t[`area_${a}`] ?? a}</button>
          ))}
          {savedCount > 0 && (
            <button type="button" aria-pressed={area === "saved"} onClick={() => setArea("saved")}>{fill(t.homeSaved ?? "Saved ({n})", { n: savedCount })}</button>
          )}
        </div>
        <div className="hm-levels" role="group" aria-label={t.homeLevel ?? "level"}>
          <span>{t.homeLevel ?? "level"}:</span>
          {levels.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={level === id} onClick={() => setLevel(id)}>{label}</button>
          ))}
        </div>
      </div>
      </div>

      {tracks.length === 0 && <p className="hm-none">{t.homeNoMatch ?? "No track matches these filters."}</p>}
      <div className="hm-tracks">
        {tracks.map((info) => (
          <TrackCard key={info.id} info={info} t={t} visited={visited[info.id] ?? 0} done={done[info.id] ?? 0} lang={lang} />
        ))}
      </div>
    </>
  );
}
