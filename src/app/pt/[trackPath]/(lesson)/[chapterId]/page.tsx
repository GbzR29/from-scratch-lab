// app/pt/[trackPath]/(lesson)/[chapterId]/page.tsx
// /pt/<track>/<chapter id> (see app/[trackPath]/(lesson)/[chapterId]/page.tsx).

import { ChapterRoute, chapterPageMetadata, chapterParams, type ChapterProps } from "@/lib/tracks/lessonRoutes";

// Built once at deploy; any other address is a 404 without running a function
export const generateStaticParams = chapterParams;
export const dynamicParams = false;
export const generateMetadata = (props: ChapterProps) => chapterPageMetadata(props, "pt");

export default function PtChapterPage(props: ChapterProps) {
  return ChapterRoute(props, "pt");
}
