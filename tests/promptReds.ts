// ── How many images of a prompt come out red ──────────────────────────────────
// Run as a worker by genai.test.ts, one per case, so that the 800 images are
// drawn side by side. workerData: { prompt, negative, guidance, n }.

import { readFileSync } from "node:fs";
import { parentPort, workerData } from "node:worker_threads";
import { encode, finalImage, readPromptLab } from "@/components/lesson/figures/genai/model";

const { prompt, negative, guidance, n } = workerData as { prompt: string; negative: string; guidance: number; n: number };
const b = readFileSync("public/models/prompt-lab.bin");
const lab = readPromptLab(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer);

let reds = 0;
for (let seed = 0; seed < n; seed++) {
  const im = finalImage(lab, { cond: encode(prompt), negative: encode(negative), seed, guidance });
  const sum = [0, 0, 0];
  let lit = 0;
  for (let i = 0; i < im.length; i += 3) {
    if (Math.max(im[i], im[i + 1], im[i + 2]) <= 0.35) continue;
    lit++;
    for (let c = 0; c < 3; c++) sum[c] += im[i + c];
  }
  if (lit >= 6 && sum[0] > 0.55 * lit && sum[1] < 0.45 * lit && sum[2] < 0.45 * lit) reds++;
}
parentPort!.postMessage(reds);
