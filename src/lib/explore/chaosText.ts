// ── "Chaos" experience: its words ────────────────────────────────────────────
// EN + PT, the two languages with their own URLs. {t}, {d} and {gap} are measured
// while it runs, never written here.

import type { UrlLang } from "@/lib/tracks/urls";

export type Guess = "seconds" | "minutes" | "forever";

const en = {
  name: "Two pendulums, almost the same start",
  seoTitle: "Chaos: 240 double pendulums, one thousandth of a millimetre apart",
  seoDesc: "Drop two double pendulums that start a thousandth of a millimetre apart, guess how long they will move together, and then drop 240 of them. Interactive, free, in the browser.",
  cardKicker: "One-minute experience",
  cardText: "They start a thousandth of a millimetre apart. How long will they move together?",
  heroLink: "See chaos in one minute",

  stage: "Double pendulum. Drag the bobs, or use the arrow keys: left and right turn the upper arm, up and down the lower one.",
  home: "From Scratch Lab, home page",
  soundOn: "Turn sound on", soundOff: "Turn sound off",
  fullscreen: "Full screen", exitFullscreen: "Exit full screen",

  aimTitle: "There are two pendulums here",
  aimBody: "You see one because they start almost in the same place: a thousandth of a millimetre separates their tips. Drag to choose where they fall from.",
  aimQuestion: "How long will they move together?",
  guess: { seconds: "A few seconds", minutes: "A few minutes", forever: "Forever" } as Record<Guess, string>,

  run1: "No push, no dice. Only gravity.",
  run2: "Now the distance between them is thinner than a strand of DNA.",
  run3: "240 pendulums. Together they fit in that same thousandth of a millimetre.",
  parted3: "They all started within the same thousandth of a millimetre.",

  time: "{t} seconds.",
  guessedRight: "You guessed right.",
  guessedWrong: "Your guess was “{guess}”.",
  parted1: "The difference had been multiplying since the start, too small to see.",
  graphNote: "In the graph, each mark is a thousand times the one below.",
  ask2: "What if the start were a thousand times more precise?",
  go2: "Try it",
  parted2: "A start a thousand times more precise bought only {d} more seconds.",
  parted2none: "A start a thousand times more precise bought no extra time at all.",
  go3: "Drop 240 at once",

  endTitle: "Nothing here was random.",
  endBody: "All 240 obey the same law, and each one has a single possible future. Yet a thousandth of a millimetre at the start was enough for 240 different ones. This is called chaos, and it is also why a weather forecast only reaches a few days ahead.",
  lesson: "Understand why this happens",
  again: "Drop from another point",

  calmTitle: "{t} seconds, still together.",
  calmBody: "From this point the difference hardly grows: it is {gap} now. The same pendulum can also be predictable. Try dropping it from higher up.",

  freeTitle: "Choose where they fall from",
  freeBody: "Drag either bob. Some points take much longer than others, and from low down they never part.",
  drop2: "Drop 2", drop240: "Drop 240",
  freeParted: "That is how long they moved together this time.",

  seconds: "s",
  gapLabel: "distance between the tips",
  before: "before",
};

const pt: typeof en = {
  name: "Dois pêndulos, quase o mesmo começo",
  seoTitle: "Caos: 240 pêndulos duplos a um milésimo de milímetro um do outro",
  seoDesc: "Solte dois pêndulos duplos que começam a um milésimo de milímetro de distância, dê seu palpite de quanto tempo vão andar juntos e depois solte 240. Interativo, grátis, no navegador.",
  cardKicker: "Experiência de um minuto",
  cardText: "Eles começam a um milésimo de milímetro um do outro. Por quanto tempo vão se mover juntos?",
  heroLink: "Ver o caos em um minuto",

  stage: "Pêndulo duplo. Arraste as bolinhas ou use as setas: esquerda e direita giram o braço de cima, para cima e para baixo giram o de baixo.",
  home: "From Scratch Lab, página inicial",
  soundOn: "Ligar o som", soundOff: "Desligar o som",
  fullscreen: "Tela cheia", exitFullscreen: "Sair da tela cheia",

  aimTitle: "Aqui há dois pêndulos",
  aimBody: "Você vê um só porque eles começam quase no mesmo lugar: um milésimo de milímetro separa as pontas. Arraste para escolher de onde eles caem.",
  aimQuestion: "Por quanto tempo vão se mover juntos?",
  guess: { seconds: "Alguns segundos", minutes: "Alguns minutos", forever: "Para sempre" },

  run1: "Nenhum empurrão, nenhum sorteio. Só a gravidade.",
  run2: "Agora a distância entre eles é mais fina que uma fita de DNA.",
  run3: "240 pêndulos. Juntos, cabem naquele mesmo milésimo de milímetro.",
  parted3: "Todos começaram no mesmo milésimo de milímetro.",

  time: "{t} segundos.",
  guessedRight: "Você acertou.",
  guessedWrong: "Seu palpite foi “{guess}”.",
  parted1: "A diferença vinha se multiplicando desde o começo, pequena demais para enxergar.",
  graphNote: "No gráfico, cada marca vale mil vezes a de baixo.",
  ask2: "E se o começo fosse mil vezes mais preciso?",
  go2: "Testar",
  parted2: "Um começo mil vezes mais preciso rendeu só {d} segundos a mais.",
  parted2none: "Um começo mil vezes mais preciso não rendeu tempo nenhum a mais.",
  go3: "Soltar 240 de uma vez",

  endTitle: "Nada aqui foi sorteado.",
  endBody: "Os 240 obedecem à mesma lei, e cada um tem um único futuro possível. Mesmo assim, um milésimo de milímetro no começo bastou para 240 futuros diferentes. Isso se chama caos, e é também por isso que a previsão do tempo só alcança alguns dias.",
  lesson: "Entender por que isso acontece",
  again: "Soltar de outro ponto",

  calmTitle: "{t} segundos, e ainda juntos.",
  calmBody: "Deste ponto, a diferença quase não cresce: agora ela é de {gap}. O mesmo pêndulo também sabe ser previsível. Experimente soltar de mais alto.",

  freeTitle: "Escolha de onde eles caem",
  freeBody: "Arraste qualquer uma das bolinhas. Alguns pontos demoram bem mais que outros, e lá de baixo eles nunca se separam.",
  drop2: "Soltar 2", drop240: "Soltar 240",
  freeParted: "Foi quanto eles andaram juntos desta vez.",

  seconds: "s",
  gapLabel: "distância entre as pontas",
  before: "antes",
};

export const CHAOS_TEXT: Record<UrlLang, typeof en> = { en, pt };

// ── Numbers in words ─────────────────────────────────────────────────────────

const local = (n: number, digits: number, lang: UrlLang) =>
  n.toLocaleString(lang === "pt" ? "pt-BR" : "en", { minimumFractionDigits: digits, maximumFractionDigits: digits });

export const secondsText = (t: number, lang: UrlLang) => local(t, 1, lang);

/** A length in metres, in millimetres down to the billionth of a metre, so the digits are seen filling up. */
export function gapText(m: number, lang: UrlLang): string {
  if (m >= 1) return `${local(m, 1, lang)} m`;
  if (m >= 0.01) return `${local(m * 100, 0, lang)} cm`;
  const mm = m * 1000;
  return `${local(mm, mm >= 1 ? 1 : mm >= 0.1 ? 2 : mm >= 0.0001 ? 4 : 7, lang)} mm`;
}
