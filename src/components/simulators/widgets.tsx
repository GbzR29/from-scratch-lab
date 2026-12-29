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

const Cpu = lazy(() => import("@/components/lesson/figures/asm/CpuFigure").then((m) => ({
  default: (({ t }) => <m.CpuFigure t={t} programs={["hello", "loop", "fact"]} />) as Widget,
})));

export const SIMULATOR_WIDGETS: Record<string, Widget[]> = {
  "c-pointers": [PointerExplorer, MemoryBox, PointerStep],
  "assembly-cpu": [Cpu],
  projectile: [named(() => import("@/components/lesson/figures/physics/ProjectileFigure"), "ProjectileFigure")],
  "periodic-table": [named(() => import("@/components/lesson/figures/chemistry/PeriodicTrendsFigure"), "PeriodicTrendsFigure")],
  perceptron: [named(() => import("@/components/lesson/figures/ai/PerceptronFigure"), "PerceptronFigure")],
  "neural-network": [named(() => import("@/components/lesson/figures/ai/MlpXorFigure"), "MlpXorFigure")],
  "diffusion-model": [
    named(() => import("@/components/lesson/figures/genai/DenoiseFigure"), "DenoiseFigure"),
    named(() => import("@/components/lesson/figures/genai/CfgFigure"), "CfgFigure"),
  ],
  "prompt-laboratory": [named(() => import("@/components/lesson/figures/genai/PromptLabFigure"), "PromptLabFigure")],
  "composition-laboratory": [named(() => import("@/components/lesson/figures/genai/CompositionFigure"), "CompositionFigure")],
  "llm-laboratory": [named(() => import("@/components/lesson/figures/genai/LlmLabFigure"), "LlmLabFigure")],
  "platformer-jump": [named(() => import("@/components/lesson/figures/gamedev/PlatformerFigure"), "PlatformerFigure")],
  "collision-response": [
    named(() => import("@/components/lesson/figures/gamedev/BallPitFigure"), "BallPitFigure"),
    named(() => import("@/components/lesson/figures/gamedev/ImpactLineFigure"), "ImpactLineFigure"),
  ],
  "separating-axis-theorem": [named(() => import("@/components/lesson/figures/gamedev/SatFigure"), "SatFigure")],
  "rigid-body": [
    named(() => import("@/components/lesson/figures/gamedev/RigidBoxesFigure"), "RigidBoxesFigure"),
    named(() => import("@/components/lesson/figures/gamedev/ImpulsePointFigure"), "ImpulsePointFigure"),
  ],
  "damped-spring": [named(() => import("@/components/lesson/figures/gamedev/SpringFigure"), "SpringFigure")],
  "circular-motion": [named(() => import("@/components/lesson/figures/physics/CircularMotionFigure"), "CircularMotionFigure")],
  pendulum: [named(() => import("@/components/lesson/figures/physics/BigSwingFigure"), "BigSwingFigure")],
  "matrix-basis": [named(() => import("@/components/lesson/figures/basis/InteractiveBasis2D"), "InteractiveBasis2D")],
  "black-hole": [named(() => import("@/components/lesson/figures/blackhole/BlackHoleLabFigure"), "BlackHoleLabFigure")],
};
