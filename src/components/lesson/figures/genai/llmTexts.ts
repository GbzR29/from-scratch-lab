// ── Texts the language-model figures start from ──────────────────────────────
// In a .ts file so that tests/llm.test.ts can check the numbers the lessons
// quote about them.

import type { LlmLang } from "./llm";

/** The first word of every story (also the prompt of the samples written during training). */
export const START: Record<LlmLang, string> = { pt: "Capitú", en: "Holmes" };

/** SamplingFigure: a sure place, a fairly sure one and an open one. */
export const SAMPLING_CONTEXTS: Record<LlmLang, string[]> = {
  pt: ["Capitú olhou para", "—Não sei, disse", "Uma noite destas, vindo da cidade para o"],
  en: ["Holmes looked at", "\"I don't know,\" said", "It was a dark"],
};

/** SurpriseFigure: a line of the books, the same words shuffled, a modern sentence, the other language. */
export const SURPRISE_TEXTS: Record<LlmLang, string[]> = {
  pt: [
    "Uma noite destas, vindo da cidade para o Engenho Novo, encontrei no trem da Central um rapaz aqui do bairro.",
    "Novo noite rapaz da Central, Engenho trem para o vindo destas, do bairro um encontrei cidade da aqui no Uma.",
    "O celular tocou e ela abriu o aplicativo no computador.",
    "To Sherlock Holmes she is always the woman.",
  ],
  en: [
    "To Sherlock Holmes she is always the woman.",
    "Woman the always is she Holmes Sherlock to.",
    "She opened the app on her phone and sent an email.",
    "Uma noite destas, vindo da cidade para o Engenho Novo.",
  ],
};
