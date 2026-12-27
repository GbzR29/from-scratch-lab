"use client";

// ── The widgets each simulator page mounts ───────────────────────────────────
// One entry per id in src/lib/simulators/catalog.ts. Each loads only its own
// figures (React.lazy), so a simulator page does not pull in the others or
// the lesson around them. A page may show more than one figure of its lesson.

import { lazy, type ComponentType } from "react";
import type { TrackTranslations } from "@/lib/tracks/types";

type Widget = ComponentType<{ t: TrackTranslations }>;

const named = <K extends string>(load: () => Promise<Record<K, ComponentType<{ t?: TrackTranslations }>>>, name: K) =>
  lazy(() => load().then((m) => ({ default: m[name] as Widget })));

const PointerExplorer = named(() => import("@/components/lesson/figures/c/PointerExplorerFigure"), "PointerExplorerFigure");
const PointerStep = named(() => import("@/components/lesson/figures/c/PointerStepFigure"), "PointerStepFigure");
const MemoryBox = lazy(() => import("@/components/lesson/figures/c/MemoryBoxFigure").then((m) => ({
  default: (({ t }) => <m.MemoryBoxFigure t={t} programs={["swapVal", "swapPtr"]} />) as Widget,
})));

export const SIMULATOR_WIDGETS: Record<string, Widget[]> = {
  "c-pointers": [PointerExplorer, MemoryBox, PointerStep],
  "platformer-jump": [named(() => import("@/components/lesson/figures/gamedev/PlatformerFigure"), "PlatformerFigure")],
  pendulum: [named(() => import("@/components/lesson/figures/physics/BigSwingFigure"), "BigSwingFigure")],
  "black-hole": [named(() => import("@/components/lesson/figures/blackhole/BlackHoleLabFigure"), "BlackHoleLabFigure")],
};
