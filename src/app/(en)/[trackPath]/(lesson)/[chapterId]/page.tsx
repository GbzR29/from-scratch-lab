// app/[trackPath]/(lesson)/[chapterId]/page.tsx
// /<track>/<chapter id>: one URL per lesson, with its own title,
// description and structured data. The lesson itself is drawn by LessonView
// in the layout. Shared with /pt/… (src/lib/tracks/lessonRoutes.tsx).

import { ChapterRoute, chapterPageMetadata, chapterParams, type ChapterProps } from "@/lib/tracks/lessonRoutes";

// Built once at deploy; any other address is a 404 without running a function
export const generateStaticParams = chapterParams;
export const dynamicParams = false;
export const generateMetadata = (props: ChapterProps) => chapterPageMetadata(props, "en");

export default function ChapterPage(props: ChapterProps) {
  return ChapterRoute(props, "en");
}
