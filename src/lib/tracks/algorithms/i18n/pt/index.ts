// PT text for this track, loaded on demand by src/lib/i18n/lessons.ts.
// Lesson text so far: the Foundations, Searching & Sorting and Linear Structures sections; the other lessons fall back to English.

import type { LessonText } from "@/lib/i18n/lessons";
import track from "./_track";
import complexity from "./complexity";
import dynamicArray from "./dynamic-array";
import elementarySorts from "./elementary-sorts";
import hashTable from "./hash-table";
import linearSorts from "./linear-sorts";
import linkedList from "./linked-list";
import memory from "./memory";
import mergeSort from "./merge-sort";
import queues from "./queues";
import quicksort from "./quicksort";
import recursion from "./recursion";
import searching from "./searching";
import stacks from "./stacks";

const bundle: LessonText = {
  strings: {
    ...complexity, ...dynamicArray, ...elementarySorts, ...hashTable, ...linearSorts, ...linkedList, ...memory,
    ...mergeSort, ...queues, ...quicksort, ...recursion, ...searching, ...stacks,
  },
  titles: track.titles,
  sections: track.sections,
};

export default bundle;
