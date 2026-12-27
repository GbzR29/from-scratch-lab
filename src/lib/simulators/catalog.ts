// src/lib/simulators/catalog.ts
// THE list of simulators: lesson widgets that also get a page of their own at
// /simulators/<id> (and /pt/simulators/<id>), so a search for "C pointer
// simulator" can land on the figure itself and go on to the lesson.
// Text only, safe on the server (metadata, sitemap, preview images); the
// widgets each page mounts are in components/simulators/widgets.tsx.
// The id is in the URL: never rename one.
//
// Add a simulator: one entry here + one entry in widgets.tsx.

export type Text = { en: string; pt: string };

export interface Simulator {
  /** URL segment. */
  id: string;
  /** The lesson that teaches it: track route segment, chapter id, track id (glyph, lesson text). */
  track: string;
  chapter: string;
  trackId: string;
  /** Short name for cards and breadcrumbs. */
  name: Text;
  /** Page and search title: what someone would type. */
  title: Text;
  /** First paragraph and meta description: what it shows, in two sentences. */
  summary: Text;
  /** Things to try, in order. */
  tryThis: { en: string[]; pt: string[] };
  /** Needs a browser feature that some do not have. */
  needs?: "webgl2";
}

export const SIMULATORS: Simulator[] = [
  {
    id: "c-pointers",
    track: "C++", chapter: "c-pointers", trackId: "cpp",
    name: { en: "Pointers in C", pt: "Ponteiros em C" },
    title: { en: "C pointer simulator: addresses, & and * in memory", pt: "Simulador de ponteiros em C: endereços, & e * na memória" },
    summary: {
      en: "Every variable here is a box with an address. Click an expression such as *p or &x and the simulator shows which box it names, its type and its value; then retarget the pointer, pass a variable to a function by value and by address, walk an array with p + i, and break things on purpose with NULL, an unset pointer and an index past the end.",
      pt: "Cada variável aqui é uma caixa com um endereço. Clique numa expressão como *p ou &x e o simulador mostra qual caixa ela nomeia, o tipo e o valor; depois mude para onde o ponteiro aponta, passe uma variável para uma função por valor e por endereço, percorra um array com p + i e quebre tudo de propósito com NULL, um ponteiro nunca inicializado e um índice além do fim.",
    },
    tryThis: {
      en: [
        "Click p = &y, then *p = 99: the same line now writes into y.",
        "Press \"break it: p = NULL\" and read what *p does.",
        "Run swap by value and by pointer step by step: only one of them swaps the caller's variables.",
        "In the array figure, slide i to 4 (allowed: one past the end) and then to 5 (undefined behaviour even before any read).",
      ],
      pt: [
        "Clique em p = &y e depois em *p = 99: a mesma linha agora escreve em y.",
        "Aperte \"quebre aqui: p = NULL\" e leia o que *p faz.",
        "Rode a troca por valor e por ponteiro passo a passo: só uma delas troca as variáveis de quem chamou.",
        "Na figura do array, deslize i até 4 (permitido: um depois do fim) e depois até 5 (comportamento indefinido antes mesmo de ler).",
      ],
    },
  },
  {
    id: "platformer-jump",
    track: "GameDev", chapter: "platformer", trackId: "gamedev",
    name: { en: "Platformer jump", pt: "Pulo de plataforma" },
    title: { en: "Platformer jump simulator: coyote time, jump buffer and gravity", pt: "Simulador de pulo de plataforma: coyote time, jump buffer e gravidade" },
    summary: {
      en: "A small level you can play, with the controller of a 2D platformer exposed as sliders: jump height, time to the top of the jump, air control, heavier fall, and the two input windows that make jumps feel fair, coyote time and the jump buffer. Each assist can be switched off, and the trail marks the jumps that only happened because of one.",
      pt: "Uma fase pequena para jogar, com o controle de um jogo de plataforma 2D exposto em sliders: altura do pulo, tempo até o topo, controle no ar, queda mais pesada e as duas janelas de entrada que deixam o pulo justo, o coyote time e o jump buffer. Cada ajuda pode ser desligada, e o rastro marca os pulos que só aconteceram por causa de uma delas.",
    },
    tryThis: {
      en: [
        "Run off a long ledge and press jump a moment late: an amber dot means coyote time saved you.",
        "Switch coyote time off and try the same jump.",
        "Set the time to apex to 0.7 s and then to 0.2 s, keeping the height: floaty against snappy.",
        "Tap jump for a short hop, then hold it, with and without variable height.",
      ],
      pt: [
        "Saia correndo de uma beirada longa e aperte pular um instante atrasado: um ponto âmbar quer dizer que o coyote time te salvou.",
        "Desligue o coyote time e tente o mesmo pulo.",
        "Ponha o tempo até o topo em 0,7 s e depois em 0,2 s, com a mesma altura: flutuante contra seco.",
        "Toque o pulo para um pulinho e depois segure, com e sem altura variável.",
      ],
    },
  },
  {
    id: "pendulum",
    track: "Physics", chapter: "simple-harmonic", trackId: "physics",
    name: { en: "Pendulum: big swings", pt: "Pêndulo: grandes amplitudes" },
    title: { en: "Pendulum simulator: when the small-angle approximation fails", pt: "Simulador de pêndulo: quando a aproximação de ângulos pequenos falha" },
    summary: {
      en: "Two pendulums released from the same angle: one follows the true equation θ'' = −(g/L) sin θ, the other the textbook small-angle answer that assumes sin θ ≈ θ. Raise the release angle and watch them drift apart, with the exact period and the approximate one side by side.",
      pt: "Dois pêndulos soltos do mesmo ângulo: um segue a equação verdadeira θ'' = −(g/L) sen θ, o outro a resposta de livro para ângulos pequenos, que supõe sen θ ≈ θ. Aumente o ângulo de soltura e veja os dois se separarem, com o período exato e o aproximado lado a lado.",
    },
    tryThis: {
      en: [
        "At 10° the two bobs stay together for many swings: the approximation is good.",
        "At 90° the true period is already about 18 % longer.",
        "At 175° the approximation still says about 2.0 s, while the real pendulum takes about 5.8 s, nearly three times as long.",
      ],
      pt: [
        "Em 10° as duas massas andam juntas por muitas oscilações: a aproximação é boa.",
        "Em 90° o período verdadeiro já é cerca de 18 % maior.",
        "Em 175° a aproximação continua dizendo cerca de 2,0 s, enquanto o pêndulo real leva cerca de 5,8 s, quase três vezes mais.",
      ],
    },
  },
  {
    id: "black-hole",
    track: "GLSL", chapter: "black-hole", trackId: "glsl",
    name: { en: "Black hole", pt: "Buraco negro" },
    title: { en: "Black hole simulator: ray-traced light bending in your browser", pt: "Simulador de buraco negro: luz curvada por ray tracing no navegador" },
    summary: {
      en: "A black hole and its glowing disk of gas, ray traced on your GPU: every pixel follows a ray of light around the hole, integrated step by step. Switch the bending between none, Newton and Einstein, turn the Doppler and gravitational redshifts on and off, and orbit the camera to see why the far side of the disk appears above the shadow.",
      pt: "Um buraco negro e o seu disco de gás brilhante, renderizados por ray tracing na sua GPU: cada pixel segue um raio de luz em volta do buraco, integrado passo a passo. Troque a curvatura entre nenhuma, Newton e Einstein, ligue e desligue os desvios Doppler e gravitacional e gire a câmera para ver por que o lado de trás do disco aparece por cima da sombra.",
    },
    tryThis: {
      en: [
        "Set bending to none, then Newton, then Einstein: the arc over the shadow appears only with bending, and Newton's bends half as much.",
        "Switch the view to images to see how many times each ray met the disk.",
        "Turn Doppler off: the two sides of the disk become equally bright.",
        "Move the camera close (distance D near 3 rₛ) and orbit.",
      ],
      pt: [
        "Ponha a curvatura em nenhuma, depois Newton, depois Einstein: o arco sobre a sombra só aparece com curvatura, e a de Newton curva a metade.",
        "Troque a visualização para imagens e veja quantas vezes cada raio encontrou o disco.",
        "Desligue o Doppler: os dois lados do disco ficam igualmente brilhantes.",
        "Aproxime a câmera (distância D perto de 3 rₛ) e gire.",
      ],
    },
    needs: "webgl2",
  },
];

export function getSimulator(id: string): Simulator | undefined {
  return SIMULATORS.find((s) => s.id === id);
}
