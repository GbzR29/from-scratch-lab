// ── The GPT of projects/gpt-numpy, run in the page ───────────────────────────
// gpt.py writes gpt.bin: 4 bytes (little-endian) with the length of a JSON
// header, the header (its characters, sizes, weight names and training log),
// then every weight as float32, in the header's order. This reads that file
// and computes, for a text, the probability of each next character: the same
// forward pass as gpt.py, written out with plain loops. The site's own copies
// are public/models/gpt-numpy-en.bin and -pt.bin (tests/llm.test.ts checks
// them against numbers the Python program printed).

export interface TinyGpt {
  chars: string[];
  context: number;
  width: number;
  heads: number;
  layers: number;
  /** [step, loss on the batch, loss on the tenth of the book never trained on] */
  log: [number, number, number][];
  params: number;
  w: Record<string, Float32Array>;
}

/** The shape of each weight gpt.py makes, from its name. */
function shape(name: string, vocab: number, context: number, width: number): number[] {
  const part = name.split(".").pop();
  switch (part) {
    case "tok": return [vocab, width];
    case "pos": return [context, width];
    case "qkv": return [width, 3 * width];
    case "mix": return [width, width];
    case "up": return [width, 4 * width];
    case "down": return [4 * width, width];
    case "out": return [width, vocab];
    default: return [width];                  // the gains of the layer norms
  }
}

export function readGpt(buf: ArrayBuffer): TinyGpt {
  const view = new DataView(buf);
  const size = view.getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, size)));
  const chars = [...(head.chars as string)];
  const { context, width, heads, layers } = head;
  const w: Record<string, Float32Array> = {};
  let at = 4 + size, params = 0;
  for (const name of head.names as string[]) {
    const n = shape(name, chars.length, context, width).reduce((a, b) => a * b, 1);
    if (at + 4 * n > buf.byteLength) throw new Error("short file");
    w[name] = new Float32Array(buf.slice(at, at + 4 * n));
    at += 4 * n;
    params += n;
  }
  if (at !== buf.byteLength || width % heads) throw new Error("not a gpt.bin");
  return { chars, context, width, heads, layers, log: head.log ?? [], params, w };
}

/** a (n × k) times w (k × m). */
function matmul(a: Float32Array, n: number, k: number, w: Float32Array, m: number): Float32Array {
  const out = new Float32Array(n * m);
  for (let i = 0; i < n; i++)
    for (let t = 0; t < k; t++) {
      const v = a[i * k + t];
      if (v === 0) continue;
      const row = t * m, o = i * m;
      for (let j = 0; j < m; j++) out[o + j] += v * w[row + j];
    }
  return out;
}

/** Each row to mean 0 and spread 1, times the gain g. */
function norm(x: Float32Array, n: number, width: number, g: Float32Array): Float32Array {
  const out = new Float32Array(n * width);
  for (let i = 0; i < n; i++) {
    let mean = 0, varr = 0;
    for (let j = 0; j < width; j++) mean += x[i * width + j];
    mean /= width;
    for (let j = 0; j < width; j++) varr += (x[i * width + j] - mean) ** 2;
    const inv = 1 / Math.sqrt(varr / width + 1e-5);
    for (let j = 0; j < width; j++) out[i * width + j] = (x[i * width + j] - mean) * inv * g[j];
  }
  return out;
}

/** Causal multi-head attention on rows of [q | k | v]. */
function attend(qkv: Float32Array, n: number, width: number, heads: number): Float32Array {
  const size = width / heads, out = new Float32Array(n * width), scale = 1 / Math.sqrt(size);
  const score = new Float32Array(n);
  for (let h = 0; h < heads; h++)
    for (let i = 0; i < n; i++) {
      const q = i * 3 * width + h * size;
      let max = -Infinity;
      for (let j = 0; j <= i; j++) {
        const k = j * 3 * width + width + h * size;
        let s = 0;
        for (let d = 0; d < size; d++) s += qkv[q + d] * qkv[k + d];
        score[j] = s * scale;
        if (score[j] > max) max = score[j];
      }
      let sum = 0;
      for (let j = 0; j <= i; j++) sum += (score[j] = Math.exp(score[j] - max));
      for (let j = 0; j <= i; j++) {
        const v = j * 3 * width + 2 * width + h * size, a = score[j] / sum;
        for (let d = 0; d < size; d++) out[i * width + h * size + d] += a * qkv[v + d];
      }
    }
  return out;
}

/** Ids of the characters of a text the model knows (the others are left out). */
export function encode(gpt: TinyGpt, text: string): number[] {
  const index = new Map(gpt.chars.map((c, i) => [c, i]));
  return [...text].flatMap((c) => index.has(c) ? [index.get(c)!] : []);
}

/** Probabilities of the next character after ids (only the last `context` are seen), at temperature T. */
export function nextChar(gpt: TinyGpt, all: number[], T = 1): Float32Array {
  const { context, width: W, heads, layers, w, chars } = gpt;
  const ids = all.slice(-context), n = ids.length, V = chars.length;
  let x: Float32Array = new Float32Array(n * W);
  ids.forEach((id, i) => { for (let j = 0; j < W; j++) x[i * W + j] = w.tok[id * W + j] + w.pos[i * W + j]; });
  for (let l = 0; l < layers; l++) {
    const a = matmul(attend(matmul(norm(x, n, W, w[`${l}.norm1`]), n, W, w[`${l}.qkv`], 3 * W), n, W, heads), n, W, w[`${l}.mix`], W);
    for (let i = 0; i < x.length; i++) x[i] += a[i];
    const up = matmul(norm(x, n, W, w[`${l}.norm2`]), n, W, w[`${l}.up`], 4 * W);
    for (let i = 0; i < up.length; i++) if (up[i] < 0) up[i] = 0;
    const m = matmul(up, n, 4 * W, w[`${l}.down`], W);
    const next: Float32Array = new Float32Array(x.length);
    for (let i = 0; i < x.length; i++) next[i] = x[i] + m[i];
    x = next;
  }
  const last = norm(x.subarray((n - 1) * W), 1, W, w.norm);
  const logits = matmul(last, 1, W, w.out, V);
  let max = -Infinity, sum = 0;
  for (let i = 0; i < V; i++) max = Math.max(max, logits[i] / T);
  for (let i = 0; i < V; i++) sum += (logits[i] = Math.exp(logits[i] / T - max));
  for (let i = 0; i < V; i++) logits[i] /= sum;
  return logits;
}

/** The character whose share of [0, 1) holds u. */
export function drawChar(p: Float32Array, u: number): number {
  for (let i = 0; i < p.length; i++) if ((u -= p[i]) < 0) return i;
  return p.length - 1;
}
