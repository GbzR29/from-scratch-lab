// ── The small models of the Generative AI track ───────────────────────────────
// The weights in public/models, run by the page's own code: they must draw what
// the lessons say, and give the numbers the lessons quote.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { Worker } from "node:worker_threads";
import { LAB_WORDS, encode, finalImage, generate, readIcons, readLatentMap, readPromptLab, spread, tokenize } from "@/components/lesson/figures/genai/model";
import { LINKS, NODES, missing, node, runOrder } from "@/components/lesson/figures/genai/workflow";

const load = (name: string) => {
  const b = readFileSync(`public/models/${name}`);
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
};
const icons = readIcons(load("diffusion-16.bin"));
const lab = readPromptLab(load("prompt-lab.bin"));
const oneHot = (c: number) => [0, 1, 2].map((k) => Number(k === c));
const seeds = (n: number) => Array.from({ length: n }, (_, i) => i);
const icon = (c: number, guidance: number, steps = 24) => seeds(24).map((seed) => finalImage(icons, { cond: oneHot(c), seed, guidance, steps }));

test("icons: the differences between images that the lessons quote", () => {
  const near = (got: number, said: number) => assert.ok(Math.abs(got - said) < 0.001, `${got} vs ${said}`);
  near(spread(icon(1, 0)), 0.135);
  near(spread(icon(1, 1)), 0.067);
  // one step ends on the average, so its images are alike
  assert.ok(spread(icon(1, 1, 1)) < 0.5 * spread(icon(1, 1)));
});

test("icons: one seed gives one image, and the classes differ", () => {
  const a = finalImage(icons, { cond: oneHot(0), seed: 7 });
  assert.deepEqual(a, finalImage(icons, { cond: oneHot(0), seed: 7 }));
  const mean = (images: Float32Array[]) => images[0].map((_, i) => images.reduce((s, im) => s + im[i], 0) / images.length);
  const [moon, planet, star] = [0, 1, 2].map((c) => mean(icon(c, 1.5)));
  const gap = (x: Float32Array, y: Float32Array) => x.reduce((s, v, i) => s + Math.abs(v - y[i]), 0) / 256;
  assert.ok(Math.min(gap(moon, planet), gap(moon, star), gap(planet, star)) > 0.05);
});

test("generation keeps every step, and ends on the clean image", () => {
  const frames = generate(icons, { cond: oneHot(2), seed: 1, steps: 8 });
  assert.equal(frames.length, 9);
  assert.deepEqual(frames[8].x, frames[7].clean);
});

/** How many of 200 images of a prompt have a red drawing (promptReds.ts, in its own thread). */
const reds = (prompt: string, negative: string, guidance: number) => new Promise<number>((done, fail) => {
  const worker = new Worker(new URL("./promptReds.ts", import.meta.url), { workerData: { prompt, negative, guidance, n: 200 } });
  worker.once("message", done);
  worker.once("error", fail);
});

test("prompt lab: naming red calls it, the negative prompt drives it away", async () => {
  const counts = await Promise.all([reds("a heart", "", 2), reds("a heart without red", "", 2), reds("a heart", "red", 2), reds("a heart", "red", 4)]);
  assert.deepEqual(counts, [35, 199, 6, 0]);
});

test("prompt lab: each word narrows the images, by the numbers of the lesson", () => {
  const said: [string, number][] = [["", 0.133], ["a moon", 0.12], ["a red moon", 0.076], ["a small red moon", 0.04], ["a big blue star at the top", 0.018]];
  for (const [prompt, value] of said) {
    const got = spread(seeds(24).map((seed) => finalImage(lab, { cond: encode(prompt), seed, guidance: 2 })));
    assert.ok(Math.abs(got - value) < 0.001, `${prompt}: ${got}`);
  }
});

test("prompt lab: words in English and Portuguese, unknown ones ignored", () => {
  const words = (s: string) => tokenize(s).filter((k) => k.word >= 0).map((k) => LAB_WORDS[k.word]);
  assert.deepEqual(words("Um CORAÇÃO vermelho, à esquerda"), ["heart", "red", "left"]);
  assert.deepEqual(encode("uma lua vermelha pequena"), encode("a small red moon"));
  assert.deepEqual(encode("a majestic cat, masterpiece, 8k"), encode(""));
  assert.deepEqual(encode("um gato majestoso, obra-prima, 8k"), encode(""));
});

test("latent map: every point decodes to pixels, and the classes sit apart", () => {
  const map = readLatentMap(load("latent-map.bin"));
  assert.equal(map.points.length, 240);
  assert.ok(map.decode(0, 0).every((v) => v >= 0 && v <= 1));
  const centre = (c: number) => {
    const p = map.points.filter((q) => q.label === c);
    return [p.reduce((s, q) => s + q.x, 0) / p.length, p.reduce((s, q) => s + q.y, 0) / p.length];
  };
  const [a, b, c] = [0, 1, 2].map(centre);
  assert.ok(Math.min(Math.hypot(a[0] - b[0], a[1] - b[1]), Math.hypot(a[0] - c[0], a[1] - c[1]), Math.hypot(b[0] - c[0], b[1] - c[1])) > 1);
});

test("ComfyUI workflow: seven nodes, nine links of matching types, in a valid order", () => {
  assert.equal(NODES.length, 7);
  assert.equal(LINKS.length, 9);
  for (const l of LINKS) assert.equal(node(l.from).outputs[l.out], node(l.to).inputs[l.input].kind);
  assert.equal(new Set(LINKS.map((l) => `${l.to}.${l.input}`)).size, NODES.reduce((n, x) => n + x.inputs.length, 0));
  const order = runOrder();
  assert.equal(order.length, 7);
  for (const l of LINKS) assert.ok(order.indexOf(l.from) < order.indexOf(l.to));
  assert.deepEqual(missing([7]), [{ node: node("decode"), input: "samples" }]);
});
