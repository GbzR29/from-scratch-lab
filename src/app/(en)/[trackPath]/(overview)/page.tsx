// app/[trackPath]/(overview)/page.tsx
// /<track>: the track's own page (its map of sections and chapters; outside
// the (lesson) group, so the lesson reader is not mounted here). Old lesson
// links, /<track>?chapter=<id>, are sent to /<track>/<id> by next.config.ts.
// Shared with /pt/<track> (src/lib/tracks/lessonRoutes.tsx).

import { TrackRoute, trackPageMetadata, trackParams, type TrackProps } from "@/lib/tracks/lessonRoutes";

// Built once at deploy; any other address is a 404 without running a function
export const generateStaticParams = trackParams;
export const dynamicParams = false;
export const generateMetadata = (props: TrackProps) => trackPageMetadata(props, "en");

export default function TrackPage(props: TrackProps) {
  return TrackRoute(props, "en");
}
