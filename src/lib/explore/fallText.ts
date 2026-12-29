// ── "One minute into a black hole" experience: its words ─────────────────────
// EN + PT. Numbers in braces come from fall.ts; tests/explore.test.ts checks the written ones.

import type { UrlLang } from "@/lib/tracks/urls";

/** When the visitor thinks the friend will see the crossing. */
export type Guess = "now" | "later" | "never";

const en = {
  name: "One minute to the centre of a black hole",
  seoTitle: "Fall into a black hole: the last minute, in real time",
  seoDesc: "Fall into a black hole with 4 million times the Sun's mass, in real time, and look around on the way. Then see the same minute through the telescope of a friend who stayed behind. Interactive, free, in the browser.",
  cardText: "You fall in while a friend watches from afar. When will they see you cross the point of no return?",

  stage: "What you see while you fall: the dark disk of the black hole, its ring of hot gas and the bent sky around it.",
  farStage: "The black hole seen from far away.",
  watchStage: "Your watch as your friend sees it: {t} seconds.",

  aimTitle: "One minute to the centre of a black hole",
  aimBody: "It has 4.3 million times the Sun's mass, like the one at the centre of our galaxy. You are falling into it, with a watch on your wrist. A friend stayed far away and follows the watch through a telescope.",
  aimQuestion: "When will your friend see you cross the point of no return?",
  guess: { now: "As I cross it", later: "Some time later", never: "Never" } as Record<Guess, string>,

  yours: "your watch",
  seen: "your friend sees this moment after",
  unseen: "your friend sees this moment",
  neverWord: "never",

  look: "Drag to look around. This is happening in real time.",
  keys: "The arrow keys work too.",
  speed: "Somebody hovering here would see you go by at {v}% of the speed of light. You feel nothing: you are in free fall.",
  near: "The point of no return is somewhere ahead. See if you can tell when you cross it.",
  crossed: "You crossed it a few seconds ago. Nothing there marks the place.",
  back: "The sky is still there. Light from outside goes on falling in and reaches you. Yours no longer gets out.",
  ahead: "No rocket could take you back now. Every way on leads to the centre.",

  centreTitle: "The centre.",
  centreBody: "It took {s} seconds from the point of no return. Only in the last tenth of a second would you have felt gravity stretching you. What happens after that, no tested theory can say.",
  go2: "What did your friend see?",

  friend: "your friend's clock",
  watching: "The same minute through the telescope, sped up {n} times. The light arrives redder and dimmer; here it is brightened so that you can go on reading the watch.",

  endTitle: "Never.",
  guessedRight: "You had it.",
  guessedWrong: "You had said “{guess}”.",
  endBody: "The watch comes closer and closer to {c} seconds and never gets there. The nearer you are to the point of no return, the longer your light takes to climb away. The light of the crossing itself never does.",
  endBoth: "Your fall lasted {s} seconds more. For your friend, that part does not happen. Both clocks are right.",
  lesson: "Understand why",
  again: "Stop the fall anywhere",

  freeTitle: "Any moment of the fall",
  freeBody: "Move the watch, and drag the picture to look around.",
};

const pt: typeof en = {
  name: "Um minuto até o centro de um buraco negro",
  seoTitle: "Caia num buraco negro: o último minuto, em tempo real",
  seoDesc: "Caia num buraco negro de 4 milhões de vezes a massa do Sol, em tempo real, olhando em volta no caminho. Depois veja o mesmo minuto pelo telescópio de um amigo que ficou longe. Interativo, grátis, no navegador.",
  cardText: "Você cai enquanto um amigo observa de longe. Quando ele vai ver você cruzar o ponto sem volta?",

  stage: "O que você vê enquanto cai: o disco escuro do buraco negro, o anel de gás quente e o céu entortado em volta.",
  farStage: "O buraco negro visto de longe.",
  watchStage: "Seu relógio como seu amigo o vê: {t} segundos.",

  aimTitle: "Um minuto até o centro de um buraco negro",
  aimBody: "Ele tem 4,3 milhões de vezes a massa do Sol, como o que fica no centro da nossa galáxia. Você está caindo nele, com um relógio no pulso. Um amigo ficou bem longe e acompanha o relógio por um telescópio.",
  aimQuestion: "Quando seu amigo vai ver você cruzar o ponto sem volta?",
  guess: { now: "Na hora em que eu cruzar", later: "Um tempo depois", never: "Nunca" },

  yours: "seu relógio",
  seen: "seu amigo vê este instante depois de",
  unseen: "seu amigo vê este instante",
  neverWord: "nunca",

  look: "Arraste para olhar em volta. Isto está acontecendo em tempo real.",
  keys: "As setas do teclado também servem.",
  speed: "Quem estivesse parado aqui veria você passar a {v}% da velocidade da luz. Você não sente nada: está em queda livre.",
  near: "O ponto sem volta está logo adiante. Veja se você percebe a hora de cruzar.",
  crossed: "Você já cruzou, faz alguns segundos. Nada marca o lugar.",
  back: "O céu continua lá. A luz de fora continua caindo e chega até você. A sua não sai mais.",
  ahead: "Nenhum foguete traria você de volta agora. Todo caminho leva ao centro.",

  centreTitle: "O centro.",
  centreBody: "Foram {s} segundos desde o ponto sem volta. Só no último décimo de segundo você sentiria a gravidade esticar seu corpo. O que acontece depois disso, nenhuma teoria testada sabe dizer.",
  go2: "E o que seu amigo viu?",

  friend: "relógio do seu amigo",
  watching: "O mesmo minuto pelo telescópio, {n} vezes mais rápido. A luz chega mais vermelha e mais fraca; aqui ela foi clareada, para você continuar lendo o relógio.",

  endTitle: "Nunca.",
  guessedRight: "Você acertou.",
  guessedWrong: "Seu palpite foi “{guess}”.",
  endBody: "O relógio chega cada vez mais perto de {c} segundos, mas não passa disso. Quanto mais perto do ponto sem volta você está, mais tempo sua luz leva para se afastar dele. A luz do cruzamento nunca sai.",
  endBoth: "Sua queda durou mais {s} segundos. Para o seu amigo, essa parte não acontece. Os dois relógios estão certos.",
  lesson: "Entender por quê",
  again: "Parar a queda onde quiser",

  freeTitle: "Qualquer instante da queda",
  freeBody: "Mexa no relógio e arraste a imagem para olhar em volta.",
};

export const FALL_TEXT: Record<UrlLang, typeof en> = { en, pt };
