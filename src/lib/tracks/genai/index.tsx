// src/lib/tracks/genai/index.tsx

// The Generative AI track: how programs make images, up to a diffusion model
// written by the reader in Python and NumPy. Every figure runs a real model,
// trained by projects/diffusion-numpy and scripts/models. The AI track supplies
// networks, backpropagation and attention.
//
// Launched 2026-12-28 with six lessons. Ideas for later: samplers and
// schedulers, image-to-image and inpainting, LoRA, ControlNet, a convolutional
// model in PyTorch.

import type { Chapter } from "@/lib/tracks/types";

const HOW = "How It Works";
const USE = "Using It";
const BUILD = "Building It";

export const genaiChapters: Chapter[] = [
  { id: "how-ai-makes-images", section: HOW, title: "How AI Generates Images", minRead: 14, load: () => import("./chapters/how-ai-makes-images").then((m) => m.HowAiMakesImagesContent) },
  { id: "diffusion-models", section: HOW, title: "Diffusion Models, Explained Visually", minRead: 18, load: () => import("./chapters/diffusion-models").then((m) => m.DiffusionModelsContent) },
  { id: "stable-diffusion", section: HOW, title: "How Stable Diffusion Works", minRead: 20, load: () => import("./chapters/stable-diffusion").then((m) => m.StableDiffusionContent) },
  { id: "comfyui", section: USE, title: "ComfyUI for Beginners", minRead: 18, load: () => import("./chapters/comfyui").then((m) => m.ComfyuiContent) },
  { id: "prompt-engineering", section: USE, title: "Prompt Engineering, with Experiments", minRead: 17, load: () => import("./chapters/prompt-engineering").then((m) => m.PromptEngineeringContent) },
  { id: "build-a-diffusion-model", section: BUILD, title: "Build a Diffusion Model from Scratch", minRead: 25, load: () => import("./chapters/build-a-diffusion-model").then((m) => m.BuildADiffusionModelContent) },
];
