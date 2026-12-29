// src/lib/tracks/genai/index.tsx

// The Generative AI track: how programs make images, up to a diffusion model
// written by the reader in Python and NumPy. Every figure runs a real model,
// trained by projects/diffusion-numpy and scripts/models. The AI track supplies
// networks, backpropagation and attention.
//
// Launched 2026-12-28 with six lessons; the same day, three on language models,
// whose figures run two small GPTs trained by scripts/models/llm_model.py,
// a fourth where the reader writes a GPT in NumPy (projects/gpt-numpy), and one on
// scenes of two objects (attribute-binding), the start of a longer part on building:
// generalisation, a U-Net, cross-attention, inpainting and a final project may follow.
// Ideas for later: samplers and
// schedulers, image-to-image and inpainting, LoRA, ControlNet, a convolutional
// model in PyTorch.

import type { Chapter } from "@/lib/tracks/types";

const HOW = "How It Works";
const USE = "Using It";
const BUILD = "Building It";
const TEXT = "Language Models";

export const genaiChapters: Chapter[] = [
  { id: "how-ai-makes-images", section: HOW, title: "How AI Generates Images", minRead: 14, load: () => import("./chapters/how-ai-makes-images").then((m) => m.HowAiMakesImagesContent) },
  { id: "diffusion-models", section: HOW, title: "Diffusion Models, Explained Visually", minRead: 18, load: () => import("./chapters/diffusion-models").then((m) => m.DiffusionModelsContent) },
  { id: "stable-diffusion", section: HOW, title: "How Stable Diffusion Works", minRead: 20, load: () => import("./chapters/stable-diffusion").then((m) => m.StableDiffusionContent) },
  { id: "comfyui", section: USE, title: "ComfyUI for Beginners", minRead: 18, load: () => import("./chapters/comfyui").then((m) => m.ComfyuiContent) },
  { id: "prompt-engineering", section: USE, title: "Prompt Engineering, with Experiments", minRead: 17, load: () => import("./chapters/prompt-engineering").then((m) => m.PromptEngineeringContent) },
  { id: "build-a-diffusion-model", section: BUILD, title: "Build a Diffusion Model from Scratch", minRead: 25, load: () => import("./chapters/build-a-diffusion-model").then((m) => m.BuildADiffusionModelContent) },
  { id: "attribute-binding", section: BUILD, title: "What Colour Is the Moon? Attribute Binding", minRead: 16, load: () => import("./chapters/attribute-binding").then((m) => m.AttributeBindingContent) },
  { id: "how-llms-write", section: TEXT, title: "How an LLM Writes Text", minRead: 16, load: () => import("./chapters/how-llms-write").then((m) => m.HowLlmsWriteContent) },
  { id: "temperature-top-k-top-p", section: TEXT, title: "Temperature, Top-k and Top-p, with Experiments", minRead: 15, load: () => import("./chapters/temperature-top-k-top-p").then((m) => m.TemperatureTopKTopPContent) },
  { id: "train-a-language-model", section: TEXT, title: "Watch a Language Model Learn to Write", minRead: 17, load: () => import("./chapters/train-a-language-model").then((m) => m.TrainALanguageModelContent) },
  { id: "build-a-gpt", section: TEXT, title: "Build a GPT from Scratch", minRead: 30, load: () => import("./chapters/build-a-gpt").then((m) => m.BuildAGptContent) },
];
