// ── About the Generative AI track ─────────────────────────────────────────────
// The text block of the track page (/GenerativeAI, /pt/GenerativeAI): what the
// track is, what the reader builds, what they need, and the four simulators and
// the two programs that go with it. Read by components/track/TrackAbout.

import type { TrackAbout } from "@/lib/tracks/about";
import { chapterHref, simulatorHref, type UrlLang } from "@/lib/tracks/urls";

const program = (lang: UrlLang) => `${chapterHref("GenerativeAI", "build-a-diffusion-model", lang)}#the-whole-program-ready-to-run`;
const gptProgram = (lang: UrlLang) => `${chapterHref("GenerativeAI", "build-a-gpt", lang)}#the-whole-program-ready-to-run`;

export const genaiAbout: TrackAbout = {
  en: {
    title: "Learn how AI makes images and text, with models that run in the page",
    paragraphs: [
      "Image generators are usually taught as a list of buttons, or as a page of equations. This track takes a third route: small diffusion models, trained for these lessons, run in your browser while you read. You watch noise turn into a planet, stop at any step, change the guidance and see what each setting really does.",
      "The first three lessons explain the ideas: what it means to generate an image, how diffusion works and what Stable Diffusion adds to it. The next two put them to use, in ComfyUI and in a laboratory of prompts, and in the sixth you write a diffusion model of your own, in one Python file, without a machine learning library. The seventh asks a model for two objects at once and finds out why the colours end up on the wrong one.",
      "The last four are about text. Two small GPTs, one trained on Machado de Assis and one on Sherlock Holmes, write in the page token by token: you see the probability of every token, take another path at any point of the story, set the temperature, top-k and top-p, and follow the training from random tokens to sentences. In the last lesson you write a GPT yourself, attention and backpropagation included, and train it on a book.",
      "The models in the figures are tiny, and that is on purpose: they are small enough to understand completely, and they work by the same formulas as the large ones. All the lessons are free, in English and Portuguese, with no sign-up.",
    ],
    build: [
      "a clear picture of what a seed, a step and the guidance scale do",
      "one reverse diffusion step, worked out by hand",
      "your first text-to-image workflow in ComfyUI",
      "prompts tested on fixed seeds instead of copied from a list",
      "a diffusion model in about 160 lines of Python and NumPy",
      "an experiment that shows where a model loses which colour goes with which object",
      "a feel for what temperature, top-k and top-p do to a language model's text",
      "a GPT in about 250 lines of NumPy, with every derivative written by hand",
    ],
    need: [
      "school maths; sine, cosine and averages are explained when they appear",
      "for the two lessons with a program, some Python, and the backpropagation lesson of the AI track if you want every line",
      "a graphics card with 6 GB or more to use ComfyUI comfortably; everything else runs on any computer",
    ],
    links: {
      title: "Try and download",
      short: "4 simulators and two programs to download",
      items: [
        { label: "Diffusion simulator", href: simulatorHref("diffusion-model", "en") },
        { label: "Prompt laboratory", href: simulatorHref("prompt-laboratory", "en") },
        { label: "Composition laboratory", href: simulatorHref("composition-laboratory", "en") },
        { label: "Language model laboratory", href: simulatorHref("llm-laboratory", "en") },
        { label: "The diffusion program in Python", href: program("en") },
        { label: "The GPT program in Python", href: gptProgram("en") },
      ],
    },
  },
  pt: {
    title: "Aprenda como a IA cria imagens e textos, com modelos que rodam na página",
    paragraphs: [
      "Geradores de imagens costumam ser ensinados como uma lista de botões ou como uma página de equações. Esta trilha segue um terceiro caminho: modelos de difusão pequenos, treinados para estas aulas, rodam no seu navegador enquanto você lê. Você vê o ruído virar um planeta, para em qualquer passo, muda o guidance e descobre o que cada ajuste faz de verdade.",
      "As três primeiras aulas explicam as ideias: o que significa gerar uma imagem, como a difusão funciona e o que o Stable Diffusion acrescenta a ela. As duas seguintes põem isso em uso, no ComfyUI e num laboratório de prompts, e na sexta você escreve o seu próprio modelo de difusão, num único arquivo Python, sem biblioteca de machine learning. A sétima pede dois objetos de uma vez a um modelo e descobre por que as cores vão parar no objeto errado.",
      "As quatro últimas são sobre texto. Dois GPTs pequenos, um treinado com Machado de Assis e outro com Sherlock Holmes, escrevem na página token por token: você vê a probabilidade de cada token, toma outro caminho em qualquer ponto da história, ajusta temperatura, top-k e top-p e acompanha o treino, de tokens aleatórios até frases. Na última aula você mesmo escreve um GPT, com atenção e backpropagation, e o treina com um livro.",
      "Os modelos das figuras são minúsculos, e é de propósito: são pequenos o bastante para entender por inteiro, e funcionam com as mesmas fórmulas dos grandes. Todas as aulas são gratuitas, em português e inglês, sem cadastro.",
    ],
    build: [
      "uma ideia clara do que fazem a seed, os passos e a escala de guidance",
      "um passo da difusão reversa, calculado à mão",
      "o seu primeiro workflow de texto para imagem no ComfyUI",
      "prompts testados com seeds fixas, em vez de copiados de uma lista",
      "um modelo de difusão em cerca de 160 linhas de Python e NumPy",
      "um experimento que mostra onde um modelo perde qual cor vai com qual objeto",
      "uma noção do que temperatura, top-k e top-p fazem com o texto de um modelo de linguagem",
      "um GPT em cerca de 250 linhas de NumPy, com cada derivada escrita à mão",
    ],
    need: [
      "matemática da escola; seno, cosseno e médias são explicados quando aparecem",
      "para as duas aulas com programa, um pouco de Python, e a aula de backpropagation da trilha de IA se você quiser entender cada linha",
      "uma placa de vídeo com 6 GB ou mais para usar o ComfyUI com conforto; todo o resto roda em qualquer computador",
    ],
    links: {
      title: "Para testar e baixar",
      short: "4 simuladores e dois programas para baixar",
      items: [
        { label: "Simulador de difusão", href: simulatorHref("diffusion-model", "pt") },
        { label: "Laboratório de prompts", href: simulatorHref("prompt-laboratory", "pt") },
        { label: "Laboratório de composição", href: simulatorHref("composition-laboratory", "pt") },
        { label: "Laboratório de modelo de linguagem", href: simulatorHref("llm-laboratory", "pt") },
        { label: "O programa de difusão em Python", href: program("pt") },
        { label: "O programa do GPT em Python", href: gptProgram("pt") },
      ],
    },
  },
};
