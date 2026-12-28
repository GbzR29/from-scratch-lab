// PT text for this track, loaded on demand by src/lib/i18n/lessons.ts.

import type { LessonText } from "@/lib/i18n/lessons";
import track from "./_track";
import balancedTrees from "./balanced-trees";
import bst from "./bst";
import complexity from "./complexity";
import dynamicArray from "./dynamic-array";
import dynamicProgramming from "./dynamic-programming";
import elementarySorts from "./elementary-sorts";
import graphs from "./graphs";
import graphTraversal from "./graph-traversal";
import greedy from "./greedy";
import hashTable from "./hash-table";
import heaps from "./heaps";
import linearSorts from "./linear-sorts";
import linkedList from "./linked-list";
import memory from "./memory";
import mergeSort from "./merge-sort";
import mst from "./mst";
import queues from "./queues";
import quicksort from "./quicksort";
import recursion from "./recursion";
import searching from "./searching";
import shortestPaths from "./shortest-paths";
import stacks from "./stacks";
import trees from "./trees";
import tries from "./tries";

const bundle: LessonText = {
  strings: {
    ...balancedTrees, ...bst, ...complexity, ...dynamicArray, ...dynamicProgramming, ...elementarySorts,
    ...graphs, ...graphTraversal, ...greedy, ...hashTable, ...heaps, ...linearSorts,
    ...linkedList, ...memory, ...mergeSort, ...mst, ...queues, ...quicksort, ...recursion,
    ...searching, ...shortestPaths, ...stacks, ...trees, ...tries,
  },
  titles: track.titles,
  sections: track.sections,
};

export default bundle;
