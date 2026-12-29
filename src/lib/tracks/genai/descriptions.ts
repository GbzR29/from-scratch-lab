// src/lib/tracks/genai/descriptions.ts
// What search results show under each Generative AI lesson's title. Server only (../seo.ts).

import type { LessonDescriptions } from "../types";

export const genaiDescriptions: LessonDescriptions = {
  "how-ai-makes-images": {
    en: "How AI generates images: a picture as a point in space, random numbers, seeds, and autoregressive models, VAEs, GANs and diffusion compared.",
    pt: "Como a IA gera imagens: uma figura como ponto no espaço, números aleatórios, seeds, e modelos autorregressivos, VAEs, GANs e difusão comparados.",
  },
  "diffusion-models": {
    en: "Diffusion models explained visually: add noise, train a network to remove it, and run a real one step by step in the browser. DDPM and DDIM by hand.",
    pt: "Modelos de difusão explicados visualmente: somar ruído, treinar uma rede para removê-lo e rodar uma de verdade no navegador. DDPM e DDIM à mão.",
  },
  "stable-diffusion": {
    en: "How Stable Diffusion works: latent space and the VAE, CLIP and cross-attention, classifier-free guidance (CFG) worked by hand, SD 1.5 vs SDXL.",
    pt: "Como o Stable Diffusion funciona: espaço latente e VAE, CLIP e atenção cruzada, classifier-free guidance (CFG) à mão, SD 1.5 e SDXL comparados.",
  },
  comfyui: {
    en: "ComfyUI tutorial for beginners: install it, understand the seven nodes of the first workflow, and what seed, steps, cfg, sampler and denoise do.",
    pt: "Tutorial de ComfyUI para iniciantes: instalar, entender os sete nós do primeiro workflow e o que fazem seed, steps, cfg, sampler e denoise.",
  },
  "prompt-engineering": {
    en: "Prompt engineering for images with a real model in the page: test words on fixed seeds, negative prompts, guidance, and why \"without red\" gives red.",
    pt: "Engenharia de prompts para imagens com um modelo real na página: testar palavras com seeds fixas, prompt negativo e por que \"sem vermelho\" dá vermelho.",
  },
  "build-a-diffusion-model": {
    en: "Build a diffusion model from scratch in Python with only NumPy: data, network, backpropagation, Adam and sampling in one file you can download.",
    pt: "Crie um modelo de difusão do zero em Python, só com NumPy: dados, rede, backpropagation, Adam e geração num único arquivo para baixar.",
  },
  "attribute-binding": {
    en: "Attribute binding in image generation: why an AI mixes up which colour goes with which object, shown with a two-object diffusion model in the page.",
    pt: "Associação de atributos na geração de imagens: por que a IA troca a cor de cada objeto, com um modelo de difusão de dois objetos na página.",
  },
  "how-llms-write": {
    en: "How an LLM writes text, with two small GPTs running in the browser: tokens, next-token probabilities, the generation loop, and text vs image diffusion.",
    pt: "Como um LLM escreve, com dois GPTs pequenos rodando no navegador: tokens, probabilidades do próximo token, o laço de geração e texto versus difusão.",
  },
  "temperature-top-k-top-p": {
    en: "LLM temperature, top-k and top-p explained with a real model: why greedy text loops, the formulas worked by hand, the seed, and settings to start from.",
    pt: "Temperatura, top-k e top-p de LLMs explicados com um modelo real: por que o texto guloso entra em laço, as fórmulas à mão, a seed e ajustes iniciais.",
  },
  "train-a-language-model": {
    en: "Watch a language model learn to write: cross-entropy and perplexity on any text, the real training curve, overfitting, parameters counted, GPT-2 and GPT-3.",
    pt: "Veja um modelo de linguagem aprender a escrever: entropia cruzada e perplexidade em qualquer texto, a curva real de treino, overfitting, parâmetros, GPT-2 e GPT-3.",
  },
  "build-a-gpt": {
    en: "Build a GPT from scratch in Python with only NumPy: characters, attention, layer norm, backpropagation by hand and training on a book, in one file.",
    pt: "Crie um GPT do zero em Python, só com NumPy: caracteres, atenção, layer norm, backpropagation à mão e treino num livro, num único arquivo.",
  },
};
