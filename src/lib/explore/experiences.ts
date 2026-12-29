// ── The full-screen experiences ──────────────────────────────────────────────
// One entry per /explore/<id>: what its card, page metadata and link preview say,
// and the lesson section it ends in. The words inside each are in <id>Text.ts.

import type { UrlLang } from "@/lib/tracks/urls";
import { CHAOS_TEXT } from "./chaosText";
import { DECK_TEXT } from "./deckText";
import { FALL_TEXT } from "./fallText";
import { GPU_TEXT } from "./gpuText";
import { RANDOM_TEXT } from "./randomText";

export type ExperienceId = "chaos" | "random" | "deck" | "black-hole" | "gpu";

export interface Experience {
  text: Record<UrlLang, { name: string; seoTitle: string; seoDesc: string; cardText: string; /** Said in place of "One-minute experience". */ kicker?: string }>;
  /** Track glyph of the link preview. */
  glyph: string;
  /** Where it ends: the section with the explanation, after the lesson's own invitation to the experience. */
  lesson: { track: string; chapter: string; section: string };
}

export const EXPERIENCES: Record<ExperienceId, Experience> = {
  chaos: { text: CHAOS_TEXT, glyph: "physics", lesson: { track: "Physics", chapter: "chaos", section: "determinism-is-not-predictability" } },
  random: { text: RANDOM_TEXT, glyph: "math", lesson: { track: "Math", chapter: "chains-with-memory", section: "a-machine-that-guesses-your-next-press" } },
  deck: { text: DECK_TEXT, glyph: "math", lesson: { track: "Math", chapter: "permutations", section: "what-one-more-card-does" } },
  "black-hole": { text: FALL_TEXT, glyph: "physics", lesson: { track: "Physics", chapter: "general-relativity", section: "on-your-watch" } },
  gpu: { text: GPU_TEXT, glyph: "opengl", lesson: { track: "OpenGL", chapter: "pipeline", section: "the-vertex-shader" } },
};

/** What they all say: on the card, in the bar at the top and on /explore. */
export const EXPLORE_TEXT = {
  en: { cardKicker: "One-minute experience", home: "From Scratch Lab, home page", fullscreen: "Full screen", exitFullscreen: "Exit full screen",
    name: "Experiences",
    lead: "Most fill the screen for about a minute: a question, your guess, and the lesson that explains the answer. Inside the GPU is a laboratory to stay in for longer. No reading beforehand, no account.",
    count: (n: number) => `${n} experiences`,
    seoTitle: "One-minute interactive experiences in maths, physics and graphics",
    seoDesc: (names: string) => `Free, full screen, in the browser: ${names}. Each one ends at the lesson that explains it.` },
  pt: { cardKicker: "Experiência de um minuto", home: "From Scratch Lab, página inicial", fullscreen: "Tela cheia", exitFullscreen: "Sair da tela cheia",
    name: "Experiências",
    lead: "Quase todas ocupam a tela por mais ou menos um minuto: uma pergunta, o seu palpite e a aula que explica a resposta. Por dentro da GPU é um laboratório, para ficar mais tempo. Sem leitura antes e sem cadastro.",
    count: (n: number) => `${n} experiências`,
    seoTitle: "Experiências interativas de um minuto em matemática, física e computação gráfica",
    seoDesc: (names: string) => `Grátis, em tela cheia, no navegador: ${names}. Cada uma termina na aula que a explica.` },
};
