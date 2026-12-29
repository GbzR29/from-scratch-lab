// ── "Can you be random?" experience: its words ───────────────────────────────
// EN + PT. Every number in braces is measured in the page, on this visitor's presses
// and on coins tossed there.

import type { UrlLang } from "@/lib/tracks/urls";

/** Where the visitor thinks the machine's score will be. */
export type Guess = "half" | "some" | "most";

const en = {
  name: "Can you be random?",
  seoTitle: "Can you be random? A machine tries to guess your next press",
  seoDesc: "Press left or right a hundred times as if you were tossing a coin. A small machine guesses each press before you make it, and then faces a thousand real coins. Interactive, free, in the browser.",
  cardText: "Press left or right a hundred times, at random. A machine guesses each press before you make it.",

  stage: "Your presses drawn as a path: each one goes a step to the left or to the right.",
  coinStage: "A thousand coins, each a dot placed by how many of its 100 tosses the machine guessed. Yours is marked.",
  left: "Left", right: "Right",
  keys: "The ← and → keys work too.",

  aimTitle: "Can you be random?",
  aimBody: "Press left or right a hundred times, as if you were tossing a coin in your head. Before each press, a machine writes down the side it expects. Nothing you press leaves this page.",
  aimQuestion: "How many of the hundred will it get right?",
  guess: { half: "About 50", some: "About 60", most: "70 or more" } as Record<Guess, string>,

  run: "Don't think too long. You will see its guesses at the end.",
  full: "That was a hundred. Lit up: the ones it guessed.",

  score: "It guessed {n} of 100.",
  guessedRight: "Just as you thought.",
  guessedWrong: "You had said “{guess}”.",
  read: "A coin would give it about 50.",
  coinlike: "That is about what a coin would give it.",
  hidden: "You kept your habits well hidden.",
  ahead: "Fewer than a coin would give it: it believed in habits you did not have.",

  tellRun: "After two or more equal presses in a row, you switched sides {a} times out of {b}. A coin would do it about half the time.",
  tellStay: "After two or more equal presses in a row, you stayed on the same side {a} times out of {b}. A coin would do it about half the time.",
  tellSwitch: "You switched sides {a} times out of {b}. A coin would do it about half the time.",
  tellRepeat: "You repeated the last side {a} times out of {b}. A coin would do it about half the time.",
  tellLeft: "You pressed left {a} times out of {b}. A coin would stay closer to half.",
  tellRight: "You pressed right {a} times out of {b}. A coin would stay closer to half.",
  tellStreak: "Your longest streak on one side was {a}. Of a thousand coins, only {b} had none longer.",

  go2: "Now a thousand coins",
  crowd: "The same machine against a thousand coins, a hundred tosses each. Every dot is one coin.",
  axis: "guessed out of 100",
  you: "you",

  endNone: "Not one of the 1,000 coins was as easy to guess as you.",
  endOne: "Only 1 of the 1,000 coins was as easy to guess as you.",
  endFew: "Only {k} of the 1,000 coins were as easy to guess as you.",
  endHabit: "Your score could be a coin's. Your habit could not.",
  endHabitBody: "As easy to guess as you: {k} of the thousand. With a habit as marked as yours: {o}.",
  endMany: "You could pass for a coin.",
  endManyBody: "Of the thousand, {k} were as easy to guess as you, or easier.",
  endBody: "The machine knows nothing about you. It counts what you did after each pattern, and a habit gives it something to count. A coin has no memory, so no machine beats half against it for long.",
  lesson: "Understand how it guesses",
  again: "Try to fool it",

  freeTitle: "It remembers you",
  freeBody: "Same machine, with everything it learned. This time you see each guess right after your press.",
  freeGo: "Start",
  freeHit: "It knew.", freeMiss: "You fooled it.",
  freeScore: "{n} of 100, against {m} the first time.",
  freeAgain: "Another hundred",
};

const pt: typeof en = {
  name: "Você consegue ser aleatório?",
  seoTitle: "Você consegue ser aleatório? Uma máquina tenta adivinhar seu próximo toque",
  seoDesc: "Aperte esquerda ou direita cem vezes, como se jogasse uma moeda. Uma máquina pequena adivinha cada toque antes de você, e depois enfrenta mil moedas de verdade. Interativo, grátis, no navegador.",
  cardText: "Aperte esquerda ou direita cem vezes, ao acaso. Uma máquina adivinha cada toque antes de você.",

  stage: "Seus toques desenhados como um caminho: cada um anda um passo para a esquerda ou para a direita.",
  coinStage: "Mil moedas, cada uma um ponto colocado conforme quantas das suas 100 jogadas a máquina acertou. O seu está marcado.",
  left: "Esquerda", right: "Direita",
  keys: "As teclas ← e → também servem.",

  aimTitle: "Você consegue ser aleatório?",
  aimBody: "Aperte esquerda ou direita cem vezes, como se jogasse uma moeda na cabeça. Antes de cada toque, uma máquina anota o lado que espera. Nada do que você aperta sai desta página.",
  aimQuestion: "Quantos dos cem ela vai acertar?",
  guess: { half: "Uns 50", some: "Uns 60", most: "70 ou mais" },

  run: "Não pense demais. Você vê os palpites dela no fim.",
  full: "Foram cem. Acesos: os que ela acertou.",

  score: "Ela acertou {n} de 100.",
  guessedRight: "Como você imaginava.",
  guessedWrong: "Você tinha dito “{guess}”.",
  read: "Com uma moeda, ela acertaria uns 50.",
  coinlike: "É mais ou menos o que ela conseguiria com uma moeda.",
  hidden: "Você escondeu bem os seus hábitos.",
  ahead: "Menos do que ela conseguiria com uma moeda: ela apostou em hábitos que você não tem.",

  tellRun: "Depois de dois ou mais toques iguais seguidos, você trocou de lado {a} de {b} vezes. Uma moeda trocaria em cerca de metade.",
  tellStay: "Depois de dois ou mais toques iguais seguidos, você continuou no mesmo lado {a} de {b} vezes. Uma moeda continuaria em cerca de metade.",
  tellSwitch: "Você trocou de lado {a} de {b} vezes. Uma moeda trocaria em cerca de metade.",
  tellRepeat: "Você repetiu o lado anterior {a} de {b} vezes. Uma moeda repetiria em cerca de metade.",
  tellLeft: "Você apertou esquerda {a} de {b} vezes. Uma moeda ficaria mais perto da metade.",
  tellRight: "Você apertou direita {a} de {b} vezes. Uma moeda ficaria mais perto da metade.",
  tellStreak: "Sua maior sequência de um lado só foi de {a}. De mil moedas, só {b} não passaram disso.",

  go2: "Agora, mil moedas",
  crowd: "A mesma máquina contra mil moedas, cem jogadas cada. Cada ponto é uma moeda.",
  axis: "acertos em 100",
  you: "você",

  endNone: "Nenhuma das 1.000 moedas foi tão fácil de adivinhar quanto você.",
  endOne: "Só 1 das 1.000 moedas foi tão fácil de adivinhar quanto você.",
  endFew: "Só {k} das 1.000 moedas foram tão fáceis de adivinhar quanto você.",
  endHabit: "O placar poderia ser de uma moeda. O hábito, não.",
  endHabitBody: "Tão fáceis de adivinhar quanto você: {k} das mil. Com um hábito tão marcado quanto o seu: {o}.",
  endMany: "Você passaria por uma moeda.",
  endManyBody: "Das mil, {k} foram tão fáceis de adivinhar quanto você, ou mais.",
  endBody: "A máquina não sabe nada sobre você. Ela conta o que você fez depois de cada padrão, e um hábito dá a ela o que contar. Uma moeda não tem memória, então nenhuma máquina passa da metade contra ela por muito tempo.",
  lesson: "Entender como ela adivinha",
  again: "Tentar enganar a máquina",

  freeTitle: "Ela se lembra de você",
  freeBody: "A mesma máquina, com tudo o que aprendeu. Desta vez você vê cada palpite logo depois do toque.",
  freeGo: "Começar",
  freeHit: "Ela sabia.", freeMiss: "Você enganou a máquina.",
  freeScore: "{n} de 100, contra {m} na primeira vez.",
  freeAgain: "Mais cem",
};

export const RANDOM_TEXT: Record<UrlLang, typeof en> = { en, pt };
