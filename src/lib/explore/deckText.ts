// ── "A deck against the universe" experience: its words ──────────────────────
// EN + PT. Numbers in braces come from deck.ts; tests/explore.test.ts checks the written ones.

import type { UrlLang } from "@/lib/tracks/urls";

const en = {
  name: "A deck against the universe",
  seoTitle: "52! explained: a deck of cards against the atoms of the universe",
  seoDesc: "Shuffle a deck into an order that has probably never existed. Then guess how many cards it takes for the orders to outnumber the atoms in the observable universe, and go on to a googol and a googolplex. Interactive, free, in the browser.",
  cardText: "Shuffle a deck. How many more cards until its orders outnumber the atoms in the universe?",

  cardStage: "The 52 cards of a deck, laid out in their present order.",
  skyStage: "A spiral galaxy standing for the orders of 52 cards. Each new card makes everything drawn so far one point among many.",
  zeroStage: "A 1 followed by zeros that shrink until they fill the screen.",
  plusStage: "A 1, a long row of zeros, and a 1 at the end.",
  before: "all you had before",

  aimTitle: "A deck against the universe",
  aimBody: "Here is a deck just out of the box, every card in its place.",
  shuffle: "Shuffle it",

  shuffledTitle: "This order has probably never existed before.",
  shuffledBody: "Suppose all 8 billion people alive had been shuffling once a second since the Big Bang. The chance that this order had already come up would be about 1 in 10⁴⁰.",
  again1: "Shuffle again",
  go1: "How many orders are there?",

  skyBody: "That is 52!, every order 52 cards can be in. There are about as many atoms in all the stars of the Milky Way. The observable universe has some 10⁸⁰ atoms, over a trillion times more.",
  skyQuestion: "How many cards would you add for the orders to outnumber them?",

  cards: "cards",
  orders: "orders",
  lackAtoms: "To match the atoms, still ×",
  lackGoogol: "To reach a googol, still ×",
  overAtoms: "More orders than atoms in the universe",
  overGoogol: "More orders than a googol",
  addFirst: "The next card can go first, last, or between any two: {n} places in all.",
  addMore: "Card {n} had {n} places to go, so each order became {n}.",
  plus: "+ 1 card", minus: "− 1 card",

  passedTitle: "Seven cards.",
  guessedRight: "You had it.",
  guessedWrong: "You had said {guess}.",
  passedBody: "With 58, the orders still had to grow {x} times to match the atoms. The 59th card alone multiplied them by 59.",
  passedNext: "A googol is a 1 followed by 100 zeros. That is the atoms of 10²⁰ universes like ours. Will it take many more cards?",
  go2: "Keep adding",

  googolTitle: "70 cards passed a googol.",
  googolBody: "Only eighteen more than a deck. To go much further, stop multiplying and start writing: a googolplex is a 1 followed by a googol of zeros.",
  go3: "Try to write it",

  plexTitle: "The atoms run out first.",
  plexBody: "Put one zero on every atom in the observable universe and you have written 1 in every 10²⁰ of them. You would need 100 quintillion universes to hold the digits. It is still a finite number.",
  go4: "+ 1",

  endTitle: "And now there is a bigger one.",
  endBody: "Whatever number you reach, adding 1 beats it. Infinity is no closer than it was with a single card.",
  lesson: "Understand why seven were enough",
  again: "Go back to the cards",
};

const pt: typeof en = {
  name: "Um baralho contra o universo",
  seoTitle: "52! explicado: um baralho contra os átomos do universo",
  seoDesc: "Embaralhe as cartas numa ordem que provavelmente nunca existiu. Depois adivinhe quantas cartas faltam para as ordens passarem dos átomos do universo observável, e siga até o googol e o googolplex. Interativo, grátis, no navegador.",
  cardText: "Embaralhe as cartas. Quantas faltam para as ordens passarem dos átomos do universo?",

  cardStage: "As 52 cartas de um baralho, na ordem em que estão agora.",
  skyStage: "Uma galáxia espiral que representa as ordens de 52 cartas. Cada carta nova faz de tudo o que estava desenhado um ponto entre muitos.",
  zeroStage: "Um 1 seguido de zeros que encolhem até encher a tela.",
  plusStage: "Um 1, uma longa fila de zeros e um 1 no fim.",
  before: "tudo o que havia antes",

  aimTitle: "Um baralho contra o universo",
  aimBody: "Este baralho acabou de sair da caixa, com cada carta no seu lugar.",
  shuffle: "Embaralhar",

  shuffledTitle: "Esta ordem provavelmente nunca existiu.",
  shuffledBody: "Imagine os 8 bilhões de pessoas vivas embaralhando uma vez por segundo desde o Big Bang. A chance de esta ordem já ter saído seria de cerca de 1 em 10⁴⁰.",
  again1: "Embaralhar de novo",
  go1: "Quantas ordens existem?",

  skyBody: "Isso é 52!, todas as ordens possíveis de 52 cartas. É mais ou menos o número de átomos de todas as estrelas da Via Láctea. O universo observável tem uns 10⁸⁰ átomos, mais de um trilhão de vezes isso.",
  skyQuestion: "Quantas cartas você acrescentaria para as ordens passarem dos átomos?",

  cards: "cartas",
  orders: "ordens",
  lackAtoms: "Para igualar os átomos, ainda ×",
  lackGoogol: "Para chegar a um googol, ainda ×",
  overAtoms: "Mais ordens que átomos no universo",
  overGoogol: "Mais ordens que um googol",
  addFirst: "A próxima carta pode entrar no começo, no fim ou entre duas outras: {n} lugares ao todo.",
  addMore: "A carta {n} tinha {n} lugares para entrar, então cada ordem virou {n}.",
  plus: "+ 1 carta", minus: "− 1 carta",

  passedTitle: "Sete cartas.",
  guessedRight: "Você acertou.",
  guessedWrong: "Você tinha dito {guess}.",
  passedBody: "Com 58, as ordens ainda teriam de crescer {x} vezes para igualar os átomos. A 59ª carta, sozinha, multiplicou tudo por 59.",
  passedNext: "Um googol é um 1 seguido de 100 zeros. São os átomos de 10²⁰ universos como o nosso. Será que faltam muitas cartas?",
  go2: "Continuar",

  googolTitle: "70 cartas passaram de um googol.",
  googolBody: "São só dezoito a mais que um baralho. Para ir muito além, em vez de multiplicar, vamos escrever: um googolplex é um 1 seguido de um googol de zeros.",
  go3: "Tentar escrever",

  plexTitle: "Os átomos acabam antes.",
  plexBody: "Com um zero em cada átomo do universo observável, você teria escrito 1 de cada 10²⁰ zeros. Só para guardar os algarismos, precisaria de 100 quintilhões de universos. E ele continua sendo um número finito.",
  go4: "+ 1",

  endTitle: "E agora existe um maior.",
  endBody: "Seja qual for o número a que você chegar, somar 1 passa dele. O infinito não está mais perto do que estava com uma carta só.",
  lesson: "Entender por que sete bastam",
  again: "Voltar às cartas",
};

export const DECK_TEXT: Record<UrlLang, typeof en> = { en, pt };
