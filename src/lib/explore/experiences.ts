// ── The full-screen experiences ──────────────────────────────────────────────
// One entry per /explore/<id>: what its card, page metadata and link preview say,
// and the lesson section it ends in. The words inside each are in <id>Text.ts.

import type { UrlLang } from "@/lib/tracks/urls";
import { CHAOS_TEXT } from "./chaosText";
import { DECK_TEXT } from "./deckText";
import { RANDOM_TEXT } from "./randomText";

export type ExperienceId = "chaos" | "random" | "deck";

export interface Experience {
  text: Record<UrlLang, { name: string; seoTitle: string; seoDesc: string; cardText: string }>;
  /** Track glyph of the link preview. */
  glyph: string;
  lesson: { track: string; chapter: string; section: string };
}

export const EXPERIENCES: Record<ExperienceId, Experience> = {
  chaos: { text: CHAOS_TEXT, glyph: "physics", lesson: { track: "Physics", chapter: "chaos", section: "determinism-is-not-predictability" } },
  random: { text: RANDOM_TEXT, glyph: "math", lesson: { track: "Math", chapter: "chains-with-memory", section: "a-machine-that-guesses-your-next-press" } },
  deck: { text: DECK_TEXT, glyph: "math", lesson: { track: "Math", chapter: "permutations", section: "a-deck-against-the-universe" } },
};

/** What they all say: on the card and in the bar at the top. */
export const EXPLORE_TEXT = {
  en: { cardKicker: "One-minute experience", home: "From Scratch Lab, home page", fullscreen: "Full screen", exitFullscreen: "Exit full screen" },
  pt: { cardKicker: "Experiência de um minuto", home: "From Scratch Lab, página inicial", fullscreen: "Tela cheia", exitFullscreen: "Sair da tela cheia" },
};
