// PT text for this track, loaded on demand by src/lib/i18n/lessons.ts.

import type { LessonText } from "@/lib/i18n/lessons";
import track from "./_track";
import attributeBinding from "./attribute-binding";
import buildADiffusionModel from "./build-a-diffusion-model";
import comfyui from "./comfyui";
import diffusionModels from "./diffusion-models";
import howAiMakesImages from "./how-ai-makes-images";
import howLlmsWrite from "./how-llms-write";
import promptEngineering from "./prompt-engineering";
import stableDiffusion from "./stable-diffusion";
import temperatureTopKTopP from "./temperature-top-k-top-p";
import trainALanguageModel from "./train-a-language-model";
import buildAGpt from "./build-a-gpt";

const bundle: LessonText = {
  strings: { ...howAiMakesImages, ...diffusionModels, ...stableDiffusion, ...comfyui, ...promptEngineering, ...buildADiffusionModel, ...attributeBinding, ...howLlmsWrite, ...temperatureTopKTopP, ...trainALanguageModel, ...buildAGpt },
  titles: track.titles,
  sections: track.sections,
};

export default bundle;
