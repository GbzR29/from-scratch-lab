// src/lib/tracks/lessonRoutes.tsx
// The server side of the lesson routes, shared by the English tree
// (app/[trackPath]/…) and the Portuguese one (app/pt/[trackPath]/…).
// A lesson is drawn by LessonView in the (lesson) layout and the track page by
// TrackOverview in (overview); these check the URL and add metadata and
// structured data. Every page is built once, at deploy time (trackParams,
// chapterParams), so a visit or a crawler costs no server time.

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import TrackOverview from "@/components/track/TrackOverview";
import { ALL_TRACKS, getTrack } from "./index";
import { chapterJsonLd, chapterMetadata, findChapter, trackJsonLd, trackMetadata } from "./seo";
import { decodeSegment, type UrlLang } from "./urls";

export type TrackProps = { params: Promise<{ trackPath: string }> };
export type ChapterProps = { params: Promise<{ trackPath: string; chapterId: string }> };

// ── The pages to build (generateStaticParams) ───────────────────────────────

export const trackParams = () => Object.keys(ALL_TRACKS).map((trackPath) => ({ trackPath }));

export const chapterParams = () =>
  Object.entries(ALL_TRACKS).flatMap(([trackPath, track]) =>
    track.chapters.map((chapter) => ({ trackPath, chapterId: chapter.id })));

/** The track named by the URL. Any other first segment (/<typo>) is a 404,
 *  since the track routes sit at the root. */
export async function requireTrack(params: Promise<{ trackPath: string }>) {
  const track = getTrack(decodeSegment((await params).trackPath));
  if (!track) notFound();
  return track;
}

// ── /<track> ────────────────────────────────────────────────────────────────

export async function trackPageMetadata({ params }: TrackProps, lang: UrlLang): Promise<Metadata> {
  return trackMetadata(decodeSegment((await params).trackPath), lang);
}

/** The track's own page: its map (TrackOverview). */
export async function TrackRoute({ params }: TrackProps, lang: UrlLang) {
  const trackPath = decodeSegment((await params).trackPath);
  await requireTrack(params);
  return (
    <>
      <JsonLd data={trackJsonLd(trackPath, lang)} />
      <TrackOverview trackPath={trackPath} />
    </>
  );
}

// ── /<track>/<chapter id> ───────────────────────────────────────────────────

export async function chapterPageMetadata({ params }: ChapterProps, lang: UrlLang): Promise<Metadata> {
  const { trackPath, chapterId } = await params;
  return chapterMetadata(decodeSegment(trackPath), decodeSegment(chapterId), lang);
}

export async function ChapterRoute({ params }: ChapterProps, lang: UrlLang) {
  const trackPath = decodeSegment((await params).trackPath);
  const chapterId = decodeSegment((await params).chapterId);
  const track = await requireTrack(params);
  if (!findChapter(track, chapterId)) notFound();
  return <JsonLd data={chapterJsonLd(trackPath, chapterId, lang)} />;
}
