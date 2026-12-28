// PT text for this track, loaded on demand by src/lib/i18n/lessons.ts.

import type { LessonText } from "@/lib/i18n/lessons";
import track from "./_track";
import buildADiffusionModel from "./build-a-diffusion-model";
import comfyui from "./comfyui";
import diffusionModels from "./diffusion-models";
import howAiMakesImages from "./how-ai-makes-images";
import promptEngineering from "./prompt-engineering";
import stableDiffusion from "./stable-diffusion";

const bundle: LessonText = {
  strings: { ...howAiMakesImages, ...diffusionModels, ...stableDiffusion, ...comfyui, ...promptEngineering, ...buildADiffusionModel },
  titles: track.titles,
  sections: track.sections,
};

export default bundle;
