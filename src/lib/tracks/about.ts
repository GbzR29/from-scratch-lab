// ── "About this track" texts ──────────────────────────────────────────────────
// Optional prose block for a track page: a title, a few paragraphs, what the
// reader builds, what they need and optional links (projects to download, a
// simulator), which the facts at the top of the page also point to. One file per track (<track>/about.ts),
// registered here by track id. EN + PT; other languages show English.

import { asmAbout } from "./asm/about";
import { genaiAbout } from "./genai/about";
import { openglAbout } from "./opengl/about";
import { vulkanAbout } from "./vulkan/about";

/** A box of links; `short` is the line in the facts box that leads down to it. */
export type AboutLinks = { title: string; short: string; items: { label: string; href: string }[] };
export type AboutText = { title: string; paragraphs: string[]; build: string[]; need: string[]; links?: AboutLinks };
export type TrackAbout = { en: AboutText; pt: AboutText };

const ABOUT: Record<string, TrackAbout> = {
  asm: asmAbout,
  genai: genaiAbout,
  opengl: openglAbout,
  vulkan: vulkanAbout,
};

export function trackAbout(trackId: string, lang: string): AboutText | undefined {
  const a = ABOUT[trackId];
  return a && (lang === "pt" ? a.pt : a.en);
}
