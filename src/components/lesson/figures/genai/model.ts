// ── The small diffusion models of the Generative AI track ────────────────────
// The trained networks that run in the page:
//   • icons: public/models/diffusion-16.bin, the weights.bin that
//     projects/diffusion-numpy/diffusion.py writes (16×16 grey: moon, planet, star);
//   • prompt lab: public/models/prompt-lab.bin, from scripts/models/prompt_model.py
//     (16×16 RGB, conditioned on a set of words);
//   • scenes of two objects: composition.ts, with the same generation loop.
// All guess the clean image from a noisy one. The formulas are those of the Python files.

/** A dense layer: out = in · w + b. */
export type Layer = { i: number; o: number; w: Float32Array; b: Float32Array };

export type Denoiser = {
  /** Values per image. */
  size: number;
  /** Length of the condition vector (classes or words). */
  cond: number;
  /** The clean image the network sees in x, at noise level (a, s), for a condition. */
  guess: (x: Float32Array, cond: ArrayLike<number>, a: number, s: number) => Float32Array;
  /** Limits of a clean value, in the network's units. */
  lo: number;
  hi: number;
  /** From the network's units to 0…1 pixels. */
  pixel: (v: number) => number;
};

export function dense({ i, o, w, b }: Layer, x: Float32Array): Float32Array {
  const y = b.slice();
  for (let k = 0; k < i; k++) {
    const v = x[k];
    if (v === 0) continue;
    for (let j = 0, at = k * o; j < o; j++) y[j] += v * w[at + j];
  }
  return y;
}

export function relu(y: Float32Array) {
  for (let j = 0; j < y.length; j++) if (y[j] < 0) y[j] = 0;
  return y;
}

function add(y: Float32Array, x: Float32Array) {
  for (let j = 0; j < y.length; j++) y[j] += x[j];
  return y;
}

/** Reads float32 arrays one after another. */
export function floats(buf: ArrayBuffer) {
  const view = new DataView(buf);
  let at = 0;
  return (n: number) => Float32Array.from({ length: n }, () => view.getFloat32((at += 4) - 4, true));
}

// ── Icons: 256 pixels + 3 classes + 2 for the time → 128 → 128 → 256 ─────────

export const ICON_N = 16;
const ICON_SIZES = [256 + 3 + 2, 128, 128, 256];
export const ICON_BYTES = 4 * (261 * 128 + 128 + 128 * 128 + 128 + 128 * 256 + 256);

export function readIcons(buf: ArrayBuffer): Denoiser {
  if (buf.byteLength !== ICON_BYTES) throw new Error(`expected ${ICON_BYTES} bytes, got ${buf.byteLength}`);
  const take = floats(buf);
  const [l1, l2, l3] = [0, 1, 2].map((k): Layer => {
    const i = ICON_SIZES[k], o = ICON_SIZES[k + 1];
    return { i, o, w: take(i * o), b: take(o) };
  });
  if (![l1, l2, l3].every((l) => l.w.every(Number.isFinite) && l.b.every(Number.isFinite))) throw new Error("not a set of weights");
  return {
    size: 256, cond: 3, lo: 0, hi: 1, pixel: (v) => v,
    guess(x, cond, a, s) {
      const input = new Float32Array(261);
      input.set(x);
      for (let c = 0; c < 3; c++) input[256 + c] = 5 * cond[c];
      input[259] = 3 * a;
      input[260] = 3 * s;
      return dense(l3, relu(dense(l2, relu(dense(l1, input)))));
    },
  };
}

// ── Prompt lab: 768 values + words + 2 for the time → 3 × 256 (residual) → 768 ─

export const LAB_WORDS = [
  "moon", "planet", "star", "heart",
  "red", "yellow", "green", "blue", "white",
  "small", "big",
  "left", "right", "top", "bottom",
] as const;
const LAB_D = 16 * 16 * 3, LAB_H = 256, GAIN = 4, MEAN = 0.1;

/** Each array is stored as a float32 scale and int8 values. */
export function readPromptLab(buf: ArrayBuffer): Denoiser {
  const view = new DataView(buf);
  let at = 0;
  const take = (n: number) => {
    const scale = view.getFloat32(at, true);
    const q = new Int8Array(buf, at + 4, n);
    at += 4 + n;
    return Float32Array.from(q, (v) => v * scale);
  };
  const sizes = [LAB_D + LAB_WORDS.length + 2, LAB_H, LAB_H, LAB_H, LAB_D];
  const [l1, l2, l3, l4] = [0, 1, 2, 3].map((k): Layer => {
    const i = sizes[k], o = sizes[k + 1];
    return { i, o, w: take(i * o), b: take(o) };
  });
  if (at !== buf.byteLength) throw new Error("not the prompt lab's weights");
  return {
    size: LAB_D, cond: LAB_WORDS.length, lo: -GAIN * MEAN, hi: GAIN * (1 - MEAN), pixel: (v) => v / GAIN + MEAN,
    guess(x, cond, a, s) {
      const input = new Float32Array(sizes[0]);
      input.set(x);
      for (let c = 0; c < LAB_WORDS.length; c++) input[LAB_D + c] = 4 * cond[c];
      input[LAB_D + LAB_WORDS.length] = 3 * a;
      input[LAB_D + LAB_WORDS.length + 1] = 3 * s;
      const h1 = relu(dense(l1, input));
      const h2 = add(relu(dense(l2, h1)), h1);
      const h3 = add(relu(dense(l3, h2)), h2);
      return dense(l4, h3);
    },
  };
}

// ── Noise and generation ─────────────────────────────────────────────────────

/** n Gaussian numbers from a starting state (mulberry32 + Box–Muller). */
export function gaussian(state: number, n: number): Float32Array {
  const uniform = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return (((t ^ (t >>> 14)) >>> 0) + 0.5) / 4294967296;
  };
  return Float32Array.from({ length: n }, () => Math.sqrt(-2 * Math.log(uniform())) * Math.cos(2 * Math.PI * uniform()));
}

/** Gaussian noise that depends only on the seed. */
export const noise = (seed: number, n: number) => gaussian(Math.imul(seed + 1, 0x9e3779b1) | 0, n);

/** Noise level at step k of n: a = how much image, s = how much noise. */
export function level(k: number, n: number) {
  const t = ((1 - k / n) * Math.PI) / 2;
  return { a: k === n ? 1 : Math.cos(t), s: k === n ? 0 : Math.sin(t) };
}

export type Frame = {
  /** The image at this step. */
  x: Float32Array;
  /** What the network takes for the clean image at this step (at the last one, the image itself). */
  clean: Float32Array;
};

/**
 * Every step from pure noise to an image. `guidance` 1 = the condition as it is;
 * other values also ask the network with `negative` (nothing by default) and
 * move away from that answer: classifier-free guidance. `start` replaces the seed's noise.
 */
export function generate(net: Denoiser, { cond, seed, steps = 24, guidance = 1, negative, start }: {
  cond: ArrayLike<number>; seed: number; steps?: number; guidance?: number; negative?: ArrayLike<number>; start?: Float32Array;
}): Frame[] {
  const none = negative ?? new Float32Array(net.cond);
  let x = start ?? noise(seed, net.size);
  const frames: Frame[] = [];
  for (let k = 0; k < steps; k++) {
    const { a, s } = level(k, steps), next = level(k + 1, steps);
    const clean = net.guess(x, cond, a, s);
    if (guidance !== 1) {
      const base = net.guess(x, none, a, s);
      for (let i = 0; i < clean.length; i++) clean[i] = base[i] + guidance * (clean[i] - base[i]);
    }
    for (let i = 0; i < clean.length; i++) clean[i] = Math.max(net.lo, Math.min(net.hi, clean[i]));
    frames.push({ x, clean });
    const now = x;
    x = clean.map((c, i) => next.a * c + (next.s * (now[i] - a * c)) / s);
  }
  frames.push({ x, clean: x });
  return frames;
}

/** Only the final image, as 0…1 pixels. */
export const finalImage = (net: Denoiser, options: Parameters<typeof generate>[1]) => {
  const frames = generate(net, options);
  return frames[frames.length - 1].x.map(net.pixel);
};

/** How different the images are from each other: the mean over pixels of the standard deviation. */
export function spread(images: Float32Array[]): number {
  if (images.length < 2) return 0;
  let sum = 0;
  for (let i = 0; i < images[0].length; i++) {
    const m = images.reduce((t, im) => t + im[i], 0) / images.length;
    sum += Math.sqrt(images.reduce((t, im) => t + (im[i] - m) ** 2, 0) / images.length);
  }
  return sum / images[0].length;
}

// ── The prompt lab's text encoder ────────────────────────────────────────────

/** Other spellings the lab accepts, Portuguese included, for the same word of the model. */
const SAME: Record<string, (typeof LAB_WORDS)[number]> = {
  lua: "moon", planeta: "planet", estrela: "star", coracao: "heart",
  vermelho: "red", vermelha: "red", amarelo: "yellow", amarela: "yellow", verde: "green", azul: "blue", branco: "white", branca: "white",
  pequeno: "small", pequena: "small", little: "small", grande: "big", large: "big",
  esquerda: "left", direita: "right", topo: "top", cima: "top", embaixo: "bottom", baixo: "bottom",
};

export type Token = { text: string; word: number };   // word = index in LAB_WORDS, or −1: unknown

export function tokenize(prompt: string): Token[] {
  return (prompt.match(/[\p{L}\p{N}]+/gu) ?? []).map((text) => {
    const plain = text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
    return { text, word: (LAB_WORDS as readonly string[]).indexOf(SAME[plain] ?? plain) };
  });
}

/** One number per known word: 1 if the prompt has it. Order and repetition are lost. */
export function encode(prompt: string): Float32Array {
  const bag = new Float32Array(LAB_WORDS.length);
  for (const { word } of tokenize(prompt)) if (word >= 0) bag[word] = 1;
  return bag;
}

// ── The latent map: 2 numbers → 128 → 256 pixels ─────────────────────────────

export type LatentMap = { decode: (x: number, y: number) => Float32Array; points: { x: number; y: number; label: number }[] };

export function readLatentMap(buf: ArrayBuffer): LatentMap {
  const take = floats(buf);
  const l1: Layer = { i: 2, o: 128, w: take(256), b: take(128) };
  const l2: Layer = { i: 128, o: 256, w: take(128 * 256), b: take(256) };
  const n = (buf.byteLength / 4 - (256 + 128 + 128 * 256 + 256)) / 3;
  const p = take(3 * n);
  return {
    decode: (x, y) => dense(l2, relu(dense(l1, Float32Array.of(x, y)))).map((v) => 1 / (1 + Math.exp(-v))),
    points: Array.from({ length: n }, (_, i) => ({ x: p[3 * i], y: p[3 * i + 1], label: p[3 * i + 2] })),
  };
}
