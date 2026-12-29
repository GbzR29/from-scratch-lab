"use client";

// ── Saved: the tracks and lessons the reader bookmarked ──────────────────────

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { TrackArt } from "@/components/brand/TrackArt";
import { useStudyText } from "@/lib/i18n/study/studyTranslations";
import { useUrlLang } from "@/lib/i18n/useUrlLang";
import { getTrack } from "@/lib/tracks";
import { TRACK_CATALOG } from "@/lib/tracks/catalog";
import { trackName } from "@/lib/tracks/crumbs";
import { lastLessonHref, readDone, readLastLesson, resumeIndex } from "@/lib/tracks/progress";
import { chapterHref, trackHref } from "@/lib/tracks/urls";
import { partsOf, type SavedPage } from "@/lib/study/saved";
import { SaveButton } from "./SaveButton";
import { useSaved } from "./useStudy";

type Strings = Record<string, string | undefined>;

export function SavedTab({ current, onLeave }: { current: string; onLeave: () => void }) {
  const text = useStudyText();
  const [saved] = useSaved();
  const tracks = saved.filter((s) => !partsOf(s.page).chapter && getTrack(partsOf(s.page).track));
  const lessons = saved.filter((s) => partsOf(s.page).chapter);
  if (!tracks.length && !lessons.length) return <p>{text.savedNone}</p>;
  return (
    <div className="st-saved">
      {tracks.length > 0 && (
        <section>
          <h3>{text.savedTracks}</h3>
          <ul>{tracks.map((s) => <SavedTrack key={s.page} saved={s} current={current} onLeave={onLeave} />)}</ul>
        </section>
      )}
      {lessons.length > 0 && (
        <section>
          <h3>{text.savedLessons}</h3>
          <ul>{lessons.map((s) => <SavedLesson key={s.page} saved={s} current={current} onLeave={onLeave} />)}</ul>
        </section>
      )}
    </div>
  );
}

type RowProps = { saved: SavedPage; current: string; onLeave: () => void };

/** The chapters finished, read again when the reader changes page. */
function useDone(trackId: string | undefined, current: string) {
  const [done, setDone] = useState<Set<string>>(new Set());
  useEffect(() => { if (trackId) setDone(readDone(trackId)); }, [trackId, current]);
  return done;
}

function SavedTrack({ saved, current, onLeave }: RowProps) {
  const text = useStudyText();
  const ui = useLanguage().t as unknown as Strings;
  const lang = useUrlLang();
  const path = partsOf(saved.page).track;
  const id = TRACK_CATALOG.find((i) => i.path === path)?.id ?? path;
  const chapters = getTrack(path)?.chapters ?? [];
  const done = useDone(id, current);
  const name = trackName(ui, path);

  const stored = readLastLesson();
  const last = stored?.track === path ? stored : null;
  const at = resumeIndex(chapters, done, last?.chapter);
  const read = chapters.filter((c) => done.has(c.id)).length;
  const isLast = last !== null && at !== null && chapters[at].id === last.chapter;
  const next = at === null ? text.begin
    : isLast && last.title ? text.goOn.replace("{title}", last.title)
    : text.goOnN.replace("{n}", String(at + 1));

  return (
    <li>
      <TrackArt id={id} />
      <div>
        <Link className="st-saved-name" href={trackHref(path, lang)} onClick={onLeave} aria-current={saved.page === current ? "page" : undefined}>{name}</Link>
        <Link className="st-saved-next" href={isLast ? lastLessonHref(last, lang) : chapterHref(path, chapters[at ?? 0].id, lang)} onClick={onLeave}>{next}</Link>
        {read > 0 && (
          <div className="st-saved-read">
            <div aria-hidden="true"><i style={{ width: `${(read / chapters.length) * 100}%` }} /></div>
            <small>{text.readOf.replace("{n}", String(read)).replace("{total}", String(chapters.length))}</small>
          </div>
        )}
      </div>
      <SaveButton page={saved.page} title={name} />
    </li>
  );
}

function SavedLesson({ saved, current, onLeave }: RowProps) {
  const text = useStudyText();
  const ui = useLanguage().t as unknown as Strings;
  const lang = useUrlLang();
  const { track, chapter = "" } = partsOf(saved.page);
  const done = useDone(getTrack(track)?.id, current);
  const title = saved.title || chapter;
  return (
    <li>
      <div>
        <Link className="st-saved-name" href={chapterHref(track, chapter, lang)} onClick={onLeave} aria-current={saved.page === current ? "page" : undefined}>{title}</Link>
        <small>{trackName(ui, track)}{done.has(chapter) && ` · ${text.read}`}</small>
      </div>
      <SaveButton page={saved.page} title={title} />
    </li>
  );
}
