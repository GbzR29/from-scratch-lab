// PT text for this track, loaded on demand by src/lib/i18n/lessons.ts.
// Lesson text so far: the Foundations section; the other lessons fall back to English.

import type { LessonText } from "@/lib/i18n/lessons";
import track from "./_track";
import complexity from "./complexity";
import memory from "./memory";
import recursion from "./recursion";

const bundle: LessonText = {
  strings: { ...complexity, ...memory, ...recursion },
  titles: track.titles,
  sections: track.sections,
};

export default bundle;
