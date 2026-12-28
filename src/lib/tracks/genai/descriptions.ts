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
};
