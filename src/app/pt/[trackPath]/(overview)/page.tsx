// app/pt/[trackPath]/(overview)/page.tsx
// /pt/<track> (see app/[trackPath]/(overview)/page.tsx).

import { TrackRoute, trackPageMetadata, trackParams, type TrackProps } from "@/lib/tracks/lessonRoutes";

// Built once at deploy; any other address is a 404 without running a function
export const generateStaticParams = trackParams;
export const dynamicParams = false;
export const generateMetadata = (props: TrackProps) => trackPageMetadata(props, "pt");

export default function PtTrackPage(props: TrackProps) {
  return TrackRoute(props, "pt");
}
