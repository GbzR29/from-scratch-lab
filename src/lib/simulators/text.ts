// src/lib/simulators/text.ts
// The words around the simulators (page chrome, titles for search engines),
// in the two languages that have their own URLs. The simulators' own text is
// in catalog.ts; the figures' text comes with their lesson.

import type { UrlLang } from "@/lib/tracks/urls";

export const SIM_TEXT = {
  en: {
    name: "Simulators",
    crumb: "simulators",
    lead: "Figures from the lessons that also work on their own. Open one, change its numbers, break it, then follow the link to the lesson that explains what you just saw. They run in the browser; nothing to install, no account.",
    count: (n: number) => (n === 1 ? "1 simulator" : `${n} simulators`),
    open: "open",
    from: "from the lesson",
    tryThis: "Things to try",
    lesson: "The lesson behind it",
    others: "Other simulators",
    all: "all simulators",
    support: "This simulator is free. If it helped something click, a coffee helps me build the next one.",
    supportLink: "support on Ko-fi",
    webgl2: "Runs on your graphics card and needs WebGL2: a recent Chrome, Edge, Firefox or Safari.",
    seoIndexTitle: "Free interactive simulators for programming, physics and graphics",
    seoIndexDesc: (names: string) => `Interactive simulators from the From Scratch Lab lessons, free and in the browser: ${names}. Each one links to the lesson that explains it.`,
  },
  pt: {
    name: "Simuladores",
    crumb: "simuladores",
    lead: "Figuras das aulas que também funcionam sozinhas. Abra uma, mude os números, quebre de propósito e depois siga o link para a aula que explica o que você acabou de ver. Rodam no navegador, sem instalar nada e sem cadastro.",
    count: (n: number) => (n === 1 ? "1 simulador" : `${n} simuladores`),
    open: "abrir",
    from: "da aula",
    tryThis: "Para experimentar",
    lesson: "A aula por trás dele",
    others: "Outros simuladores",
    all: "todos os simuladores",
    support: "Este simulador é gratuito. Se ele te ajudou a entender algo, um café ajuda a construir o próximo.",
    supportLink: "apoiar no Ko-fi",
    webgl2: "Roda na placa de vídeo e precisa de WebGL2: um Chrome, Edge, Firefox ou Safari recente.",
    seoIndexTitle: "Simuladores interativos grátis de programação, física e gráficos",
    seoIndexDesc: (names: string) => `Simuladores interativos das aulas do From Scratch Lab, grátis e no navegador: ${names}. Cada um leva à aula que o explica.`,
  },
} satisfies Record<UrlLang, unknown>;
