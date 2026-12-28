// PT text for this track, loaded on demand by src/lib/i18n/lessons.ts.
// Lesson text so far: the Foundations and Searching & Sorting sections; the other lessons fall back to English.

import type { LessonText } from "@/lib/i18n/lessons";
import track from "./_track";
import complexity from "./complexity";
import elementarySorts from "./elementary-sorts";
import linearSorts from "./linear-sorts";
import memory from "./memory";
import mergeSort from "./merge-sort";
import quicksort from "./quicksort";
import recursion from "./recursion";
import searching from "./searching";

const bundle: LessonText = {
  strings: { ...complexity, ...elementarySorts, ...linearSorts, ...memory, ...mergeSort, ...quicksort, ...recursion, ...searching },
  titles: track.titles,
  sections: track.sections,
};

export default bundle;
