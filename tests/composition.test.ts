// ── "What Colour Is the Moon?": the two-object model and its figure ───────────
// The weights came with their own results (256 scenes × seeds 0–3 in each code);
// the page's code must give the same ones, and the numbers the lesson quotes.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  SCENE_START, SCENE_STEPS, difference, judge, judgeScores, paintScene, readComposition, sameScene, sceneCode, sceneFromLink, sceneToLink, swapColours, toRows,
  type Scene,
} from "@/components/lesson/figures/genai/composition";
import { encode } from "@/components/lesson/figures/genai/model";
import { changedSettings, registerSettings } from "@/components/lesson/kit/liveSettings";

const file = readFileSync("public/models/composition.bin");
const buf = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer;
const net = readComposition(buf);
const last = (scene: Scene, seed: number, loose: boolean) => paintScene(net, scene, seed, loose)[SCENE_STEPS].x;
const seeds = (n: number) => Array.from({ length: n }, (_, i) => i);
const ALL: Scene[] = seeds(256).map((i) => [(i >> 6) & 3, (i >> 4) & 3, (i >> 2) & 3, i & 3]);
const MOON_STAR: Scene = [0, 0, 1, 1];

test("the two prompts of the prompt laboratory are one and the same to its model", () => {
  const pt = ["lua vermelha esquerda estrela azul direita", "lua azul esquerda estrela vermelha direita"];
  const en = ["red moon left, blue star right", "blue moon left, red star right"];
  for (const text of [...pt, ...en]) assert.deepEqual(encode(text), encode(pt[0]));
  assert.equal(encode(pt[0]).reduce((a, b) => a + b), 6);
});

test("loose words: swapping the colours changes nothing, at any step", () => {
  const swapped = swapColours(MOON_STAR);
  assert.deepEqual(sceneCode(MOON_STAR, true), sceneCode(swapped, true));
  assert.notDeepEqual(sceneCode(MOON_STAR, false), sceneCode(swapped, false));
  for (const seed of seeds(32)) assert.deepEqual(paintScene(net, MOON_STAR, seed, true), paintScene(net, swapped, seed, true));
});

test("equal colours: the swap is the same scene in both codes", () => {
  const scene: Scene = [0, 2, 1, 2];
  assert.deepEqual(swapColours(scene), scene);
  for (const loose of [true, false]) assert.equal(difference(last(scene, 5, loose), last(swapColours(scene), 5, loose)), 0);
});

test("step 0: four copies of the same noise; by object, the scenes part at the first step", () => {
  const start = [true, false].flatMap((loose) => [MOON_STAR, swapColours(MOON_STAR)].map((s) => paintScene(net, s, 9, loose)));
  for (const frames of start) assert.deepEqual(frames[0].x, start[0][0].x);
  assert.ok(difference(start[2][1].x, start[3][1].x) > 0);
});

test("two objects of the same shape: the list also loses how many there are", () => {
  // a red and a blue moon: moon, red, blue, with nothing to say "two"
  assert.equal(sceneCode([0, 0, 0, 1], true).reduce((a, b) => a + b), 3);
});

test("the results that came with the weights, and the ceiling of the loose list", () => {
  assert.equal(new Set(ALL.map((s) => sceneCode(s, true).join())).size, 100);
  assert.equal(new Set(ALL.map((s) => sceneCode(s, false).join())).size, 256);
  const seen = new Map<string, Scene>();
  const count = (loose: boolean) => {
    const total = { shapes: 0, colours: 0, both: 0, misses: [] as string[] };
    for (const scene of ALL) for (const seed of seeds(4)) {
      const key = `${sceneCode(scene, loose).join("")}/${seed}`;
      const read = seen.get(key) ?? judge(last(scene, seed, loose));
      seen.set(key, read);
      const shapes = read[0] === scene[0] && read[2] === scene[2], colours = read[1] === scene[1] && read[3] === scene[3];
      total.shapes += Number(shapes);
      total.colours += Number(colours);
      total.both += Number(shapes && colours);
      if (!loose && !(shapes && colours)) total.misses.push(`${scene.join("")}/${seed}`);
    }
    return total;
  };
  assert.deepEqual(count(true), { shapes: 603, colours: 617, both: 360, misses: [] });
  assert.deepEqual(count(false), { shapes: 1024, colours: 1023, both: 1023, misses: ["3332/0"] });
});

test("red moon and blue star, 200 seeds: which scene the loose list ends in", () => {
  const tally = new Map<string, number>();
  let right = 0;
  for (const seed of seeds(200)) {
    const read = judge(last(MOON_STAR, seed, true)).join("");
    tally.set(read, (tally.get(read) ?? 0) + 1);
    right += Number(sameScene(judge(last(MOON_STAR, seed, false)), MOON_STAR));
  }
  assert.deepEqual(["0011", "0110", "1001", "1100"].map((k) => tally.get(k)), [57, 37, 36, 30]);
  assert.equal(right, 200);
});

test("the judge's one mistake is a close call between blue and green", () => {
  const { colours } = judgeScores(last([3, 3, 3, 2], 0, false), 0);
  assert.deepEqual(colours.map((v) => v.toFixed(3)), ["0.392", "0.972", "0.619", "0.966"]);
});

test("the picture's rows: left half, then right half", () => {
  const x = Float32Array.from({ length: 864 }, (_, i) => i), rows = toRows(x);
  assert.deepEqual([rows[0], rows[35], rows[36], rows[72]], [0, 35, 432, 36]);
  assert.equal(new Set(rows).size, 864);
});

test("a file of another size is refused", () => {
  assert.throws(() => readComposition(buf.slice(4)));
});

// Links people have sent: this text must keep opening the same scene, in both languages
test("scene link: the format, the way back, the reset, and mangled links", () => {
  const sent = { scene: [3, 3, 3, 2] as Scene, seed: 0, step: 24 };
  assert.equal(sceneToLink(sent), "v1_f3_c3_g3_d2_s0_k24");
  assert.deepEqual(sceneFromLink("v1_f3_c3_g3_d2_s0_k24"), sent);
  assert.deepEqual(sceneFromLink(sceneToLink(SCENE_START)), SCENE_START);
  for (const junk of ["", "junk", "v2_f3_c3", "fNaN_c"]) assert.deepEqual(sceneFromLink(junk), SCENE_START);
  assert.deepEqual(sceneFromLink("v1_f9_c-1_g1.4_d2_s99999_k-3"), { scene: [3, 0, 1, 2], seed: 999, step: 0 });
});

test("changing the language carries the scene, and a reset one carries nothing", () => {
  let now = SCENE_START;
  const withdraw = registerSettings("scene", () => sceneToLink(now));
  now = { scene: [2, 2, 0, 3], seed: 12, step: 7 };
  assert.deepEqual(sceneFromLink(changedSettings("").scene), now);
  now = SCENE_START;
  assert.deepEqual(changedSettings(""), {});
  withdraw();
});
