// ── Figure deck ─────────────────────────────────────────────────────────────
// Every home-page figure and the lesson that teaches its idea. The hero shows
// one of them at a time, with a link to its lesson (HeroFigure); the Bézier curve
// has no lesson yet, so no link. To add one: write it on HeroFrame (./frame.tsx)
// and list it here.

import type { ComponentType } from "react";
import type { HeroProps } from "./frame";
import Terrain from "./Terrain";
import Pendulum from "./Pendulum";
import SineWave from "./SineWave";
import Projectile from "./Projectile";
import Refraction from "./Refraction";
import Bezier from "./Bezier";
import GradientDescent from "./GradientDescent";
import Raster from "./Raster";
import Pitch from "./Pitch";
import Bond from "./Bond";
import Search from "./Search";
import NextToken from "./NextToken";
import BlackHole from "./BlackHole";
import Ocean from "./Ocean";
import Snowball from "./Snowball";
import PathTracer from "./PathTracer";
import { getTrack } from "@/lib/tracks";
import { TRACK_CATALOG } from "@/lib/tracks/catalog";
import { chapterHref, type UrlLang } from "@/lib/tracks/urls";
import physicsPt from "@/lib/tracks/physics/i18n/pt/_track";
import mathPt from "@/lib/tracks/math/i18n/pt/_track";
import aiPt from "@/lib/tracks/ai/i18n/pt/_track";
import openglPt from "@/lib/tracks/opengl/i18n/pt/_track";
import glslPt from "@/lib/tracks/glsl/i18n/pt/_track";
import musicPt from "@/lib/tracks/music/i18n/pt/_track";
import chemistryPt from "@/lib/tracks/chemistry/i18n/pt/_track";
import algorithmsPt from "@/lib/tracks/algorithms/i18n/pt/_track";
import genaiPt from "@/lib/tracks/genai/i18n/pt/_track";

export interface DeckFigure {
  Figure: ComponentType<HeroProps>;
  /** Track route segment and chapter id of the lesson that teaches it. */
  lesson?: { track: string; chapter: string };
  /** Drawn on GLStage: skipped in a browser without WebGL2. */
  webgl?: true;
}

/** The first one is the live version of the hero's engraving. In the order "another" shows them: the subject changes at each step, and the WebGL figures sit apart. */
export const DECK: DeckFigure[] = [
  { Figure: Terrain, lesson: { track: "OpenGL", chapter: "terrain" } },
  { Figure: Raster, lesson: { track: "OpenGL", chapter: "pipeline" } },
  { Figure: BlackHole, lesson: { track: "GLSL", chapter: "black-hole" }, webgl: true },
  { Figure: Pendulum, lesson: { track: "Physics", chapter: "simple-harmonic" } },
  { Figure: Pitch, lesson: { track: "Music", chapter: "pitch" } },
  { Figure: GradientDescent, lesson: { track: "AI", chapter: "gradient-descent" } },
  { Figure: Bond, lesson: { track: "Chemistry", chapter: "covalent-lewis" } },
  { Figure: Search, lesson: { track: "Algorithms", chapter: "searching" } },
  { Figure: Ocean, lesson: { track: "GLSL", chapter: "ocean" }, webgl: true },
  { Figure: NextToken, lesson: { track: "GenerativeAI", chapter: "temperature-top-k-top-p" } },
  { Figure: Snowball, lesson: { track: "GLSL", chapter: "snow" }, webgl: true },
  { Figure: SineWave, lesson: { track: "Math", chapter: "waves" } },
  { Figure: PathTracer, lesson: { track: "GLSL", chapter: "pathtracing" }, webgl: true },
  { Figure: Projectile, lesson: { track: "Physics", chapter: "kinematics-2d" } },
  { Figure: Refraction, lesson: { track: "Physics", chapter: "geometric-optics" } },
  { Figure: Bezier },
];

const PT_TITLES: Record<string, { titles: Record<string, string> }> = {
  physics: physicsPt, math: mathPt, ai: aiPt, opengl: openglPt, glsl: glslPt, music: musicPt, chemistry: chemistryPt, algorithms: algorithmsPt, genai: genaiPt,
};

export interface DeckLesson {
  href: string;
  /** Track id, for its glyph and its name key (trackName_<id>). */
  trackId: string;
  trackTitle: string;
  title: string;
}

/** The lesson a figure links to, in the page's language; undefined if it has none or it moved. */
export function deckLesson(entry: DeckFigure, lang: UrlLang): DeckLesson | undefined {
  if (!entry.lesson) return undefined;
  const { track, chapter } = entry.lesson;
  const info = TRACK_CATALOG.find((i) => i.path === track);
  const found = getTrack(track)?.chapters.find((c) => c.id === chapter);
  if (!info || !found) return undefined;
  const title = (lang === "pt" && PT_TITLES[info.id]?.titles[chapter]) || found.title;
  return { href: chapterHref(track, chapter, lang), trackId: info.id, trackTitle: info.title, title };
}
