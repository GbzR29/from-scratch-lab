// ── The small language models of the Generative AI track ─────────────────────
// public/models/llm-pt.bin (read Machado de Assis) and llm-en.bin (read Sherlock
// Holmes), written by scripts/models/llm_model.py. This file reads them and runs
// them: the tokenizer, a GPT forward pass with a cache of keys and values, and
// the rules that turn the model's numbers into a chosen token. The sums are the
// same as in the script's `reference`, so the tests can compare them.

export type LlmLang = "pt" | "en";

interface Header {
  lang: LlmLang; vocab: number; ctx: number; d: number; layers: number; heads: number;
  tokens: string[]; merges: [number, number][];
  weights: { name: string; shape: number[]; at: number }[];
  /** [step, training loss, validation loss], every 100 steps. */
  curve: [number, number, number][];
  /** Text written during training at `step` (the prompt included), seed 1, temperature 0.8. */
  samples: { step: number; loss: number; ids: number[] }[];
  books: number[]; characters: number; trainTokens: number; params: number;
  test: { text: string; ids: number[]; probe: number[]; top: number[]; probs: number[] };
}

/** A matrix of `rows` × `cols` int8 values, one scale per row. */
type Matrix = { rows: number; cols: number; q: Int8Array; scale: Float32Array };

export type Llm = Omit<Header, "weights"> & {
  encode: (text: string) => number[];
  decode: (ids: number[]) => string;
  /** A reader that remembers what it has read (see Reader). */
  reader: () => Reader;
};

// ── Reading the file ─────────────────────────────────────────────────────────

export function readLlm(buf: ArrayBuffer): Llm {
  const size = new DataView(buf).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, size))) as Header;
  const base = 4 + size;
  const matrices = new Map<string, Matrix>(), vectors = new Map<string, Float32Array>();
  const { weights, ...rest } = head;
  for (const { name, shape, at } of weights) {
    const start = base + at;
    if (shape.length === 2) {
      const [rows, cols] = shape;
      matrices.set(name, {
        rows, cols,
        scale: new Float32Array(buf.slice(start, start + 4 * rows)),
        q: new Int8Array(buf, start + 4 * rows, rows * cols),
      });
    } else vectors.set(name, new Float32Array(buf.slice(start, start + 4 * shape[0])));
  }
  const m = (name: string) => matrices.get(name)!;
  const v = (name: string) => vectors.get(name)!;
  const net: Net = {
    tok: m("tok.weight"), pos: m("pos.weight"), lnG: v("ln.weight"), lnB: v("ln.bias"),
    blocks: Array.from({ length: head.layers }, (_, i) => {
      const p = (k: string) => `blocks.${i}.${k}`;
      return {
        ln1G: v(p("ln1.weight")), ln1B: v(p("ln1.bias")), qkv: m(p("qkv.weight")), qkvB: v(p("qkv.bias")),
        proj: m(p("proj.weight")), projB: v(p("proj.bias")),
        ln2G: v(p("ln2.weight")), ln2B: v(p("ln2.bias")), fc: m(p("fc.weight")), fcB: v(p("fc.bias")),
        out: m(p("out.weight")), outB: v(p("out.bias")),
      };
    }),
  };
  const encode = tokenizer(head.tokens, head.merges);
  return {
    ...rest,
    encode,
    decode: (ids) => ids.map((i) => head.tokens[i] ?? "").join(""),
    reader: () => makeReader(net, head),
  };
}

// ── Tokenizer ────────────────────────────────────────────────────────────────

type Kind = "n" | "s" | "L" | "N" | "P";
const kind = (c: string): Kind =>
  c === "\n" ? "n" : c === " " ? "s" : /\p{L}/u.test(c) ? "L" : /\p{Nd}/u.test(c) ? "N" : "P";

/** Words, numbers and runs of punctuation, each with the space before it; a newline alone. */
export function pieces(text: string): string[] {
  const s = [...text.normalize("NFC")], out: string[] = [];
  let i = 0;
  while (i < s.length) {
    const start = i;
    let k = kind(s[i]);
    if (k === "n" || (k === "s" && (i + 1 === s.length || "ns".includes(kind(s[i + 1]))))) {
      out.push(s[i++]);
      continue;
    }
    if (k === "s") k = kind(s[++i]);
    i++;
    while (i < s.length && kind(s[i]) === k) i++;
    out.push(s.slice(start, i).join(""));
  }
  return out;
}

function tokenizer(tokens: string[], merges: [number, number][]) {
  const index = new Map(tokens.map((t, i) => [t, i]));
  const rank = new Map(merges.map(([a, b], r) => [`${a} ${b}`, r]));
  const cache = new Map<string, number[]>();
  const word = (w: string) => {
    let ids = cache.get(w);
    if (ids) return ids;
    ids = [...w].map((c) => index.get(c) ?? -1).filter((i) => i >= 0);
    while (ids.length > 1) {
      let best = Infinity, at = -1;
      for (let i = 0; i + 1 < ids.length; i++) {
        const r = rank.get(`${ids[i]} ${ids[i + 1]}`);
        if (r !== undefined && r < best) { best = r; at = i; }
      }
      if (at < 0) break;
      ids.splice(at, 2, index.get(tokens[ids[at]] + tokens[ids[at + 1]])!);
    }
    cache.set(w, ids);
    return ids;
  };
  return (text: string) => pieces(text).flatMap(word);
}

// ── The network ──────────────────────────────────────────────────────────────

type Block = {
  ln1G: Float32Array; ln1B: Float32Array; qkv: Matrix; qkvB: Float32Array; proj: Matrix; projB: Float32Array;
  ln2G: Float32Array; ln2B: Float32Array; fc: Matrix; fcB: Float32Array; out: Matrix; outB: Float32Array;
};
type Net = { tok: Matrix; pos: Matrix; lnG: Float32Array; lnB: Float32Array; blocks: Block[] };

/** out = M · x (+ bias), with M's rows dequantised on the fly. */
function apply(m: Matrix, x: Float32Array, bias?: Float32Array): Float32Array {
  const out = new Float32Array(m.rows), { q, scale, cols } = m;
  for (let r = 0; r < m.rows; r++) {
    let s = 0;
    for (let c = 0, at = r * cols; c < cols; c++) s += q[at + c] * x[c];
    out[r] = s * scale[r] + (bias ? bias[r] : 0);
  }
  return out;
}

function row(m: Matrix, r: number): Float32Array {
  const out = new Float32Array(m.cols);
  for (let c = 0; c < m.cols; c++) out[c] = m.q[r * m.cols + c] * m.scale[r];
  return out;
}

function norm(x: Float32Array, g: Float32Array, b: Float32Array): Float32Array {
  let mean = 0, varc = 0;
  for (const v of x) mean += v;
  mean /= x.length;
  for (const v of x) varc += (v - mean) ** 2;
  const k = 1 / Math.sqrt(varc / x.length + 1e-5);
  return x.map((v, i) => (v - mean) * k * g[i] + b[i]);
}

const gelu = (x: number) => 0.5 * x * (1 + Math.tanh(0.7978845608028654 * (x + 0.044715 * x * x * x)));

/** How much each earlier token weighed for the last one: [layer][head][position]. */
export type Attention = Float32Array[][];

/**
 * Reads tokens one at a time and remembers, for every layer, the keys and values of
 * what it read: the next token then costs the same whatever came before. It never
 * holds more than the model's context; past that, `read` keeps the most recent half
 * and reads it again, which is what the figures need and much cheaper than sliding.
 */
export type Reader = {
  /** Tokens read so far (at most the context). */
  ids: number[];
  /** Reads `ids` from the start (sharing what matches what was already read). Returns the scores of the next token. */
  read: (ids: number[]) => Float32Array;
  /** For the last token read. */
  attention: () => Attention;
};

function makeReader(net: Net, head: Header): Reader {
  const { d, heads, ctx } = head, hd = d / heads;
  const keys = net.blocks.map(() => new Float32Array(ctx * d));
  const values = net.blocks.map(() => new Float32Array(ctx * d));
  let ids: number[] = [], logits: Float32Array = new Float32Array(head.vocab), att: Attention = [];

  const step = (token: number, at: number) => {
    let x: Float32Array = row(net.tok, token);
    const p = row(net.pos, at);
    for (let i = 0; i < d; i++) x[i] += p[i];
    att = [];
    net.blocks.forEach((b, layer) => {
      const qkv = apply(b.qkv, norm(x, b.ln1G, b.ln1B), b.qkvB);
      keys[layer].set(qkv.subarray(d, 2 * d), at * d);
      values[layer].set(qkv.subarray(2 * d, 3 * d), at * d);
      const mixed = new Float32Array(d), weights: Float32Array[] = [];
      for (let h = 0; h < heads; h++) {
        const w = new Float32Array(at + 1);
        let top = -Infinity;
        for (let j = 0; j <= at; j++) {
          let s = 0;
          for (let c = 0; c < hd; c++) s += qkv[h * hd + c] * keys[layer][j * d + h * hd + c];
          w[j] = s / Math.sqrt(hd);
          if (w[j] > top) top = w[j];
        }
        let sum = 0;
        for (let j = 0; j <= at; j++) sum += (w[j] = Math.exp(w[j] - top));
        for (let j = 0; j <= at; j++) {
          w[j] /= sum;
          for (let c = 0; c < hd; c++) mixed[h * hd + c] += w[j] * values[layer][j * d + h * hd + c];
        }
        weights.push(w);
      }
      att.push(weights);
      const a = apply(b.proj, mixed, b.projB);
      for (let i = 0; i < d; i++) x[i] += a[i];
      const f = apply(b.fc, norm(x, b.ln2G, b.ln2B), b.fcB).map(gelu);
      const o = apply(b.out, f, b.outB);
      for (let i = 0; i < d; i++) x[i] += o[i];
    });
    x = norm(x, net.lnG, net.lnB);
    logits = apply(net.tok, x);
  };

  const reader: Reader = {
    get ids() { return ids; },
    read(all) {
      // Past the context, the window starts at a multiple of half the context, so it
      // moves only every ctx/2 tokens and the cache serves the tokens in between.
      const half = ctx >> 1;
      const want = all.length > ctx ? all.slice(half * Math.ceil((all.length - ctx) / half)) : all;
      let same = 0;
      while (same < ids.length && same < want.length && ids[same] === want[same]) same++;
      if (same === want.length && same === ids.length && same > 0) return logits;
      if (same === want.length && same > 0) same--;               // went back: the last token is read again
      ids = want.slice(0, same);
      for (let i = same; i < want.length; i++) { step(want[i], i); ids.push(want[i]); }
      return logits;
    },
    attention: () => att,
  };
  return reader;
}

// ── From scores to a choice ──────────────────────────────────────────────────

export type Sampling = { temperature: number; topK: number; topP: number };

/** Plain probabilities (temperature 1). */
export function softmax(logits: Float32Array, temperature = 1): Float64Array {
  let top = -Infinity;
  for (const v of logits) if (v > top) top = v;
  const p = Float64Array.from(logits, (v) => Math.exp((v - top) / temperature));
  const sum = p.reduce((s, v) => s + v, 0);
  return p.map((v) => v / sum);
}

export type Choice = { id: number; p: number; final: number };

/**
 * The tokens worth showing, most likely first: `p` with temperature 1, `final` after the
 * temperature, top-k and top-p (0 = cut). Temperature 0 means always the most likely.
 */
export function choices(logits: Float32Array, { temperature, topK, topP }: Sampling): Choice[] {
  const plain = softmax(logits);
  const order = Array.from(plain.keys()).sort((a, b) => plain[b] - plain[a]);
  const final = new Float64Array(plain.length);
  if (temperature <= 0) final[order[0]] = 1;
  else {
    const hot = softmax(logits, temperature);
    let kept = 0, mass = 0;
    for (const id of order) {
      if (kept >= topK || (kept > 0 && mass >= topP)) break;
      final[id] = hot[id];
      mass += hot[id];
      kept++;
    }
    for (const id of order) final[id] /= mass;
  }
  return order.map((id) => ({ id, p: plain[id], final: final[id] }));
}

/** A token drawn from `final`, with a number from 0 to 1. */
export function pick(list: Choice[], u: number): number {
  let acc = 0;
  for (const c of list) {
    if (c.final === 0) continue;
    acc += c.final;
    if (u < acc) return c.id;
  }
  return list.find((c) => c.final > 0)!.id;
}

/** Numbers from 0 to 1 that depend only on the seed (mulberry32). */
export function random(seed: number) {
  let state = Math.imul(seed + 1, 0x9e3779b1) | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Written = { id: number; p: number };

/** Continues `start` for `count` tokens. Each token comes with the probability it had (temperature 1). */
export function write(llm: Llm, start: number[], count: number, sampling: Sampling, seed: number, reader = llm.reader()): Written[] {
  const u = random(seed), ids = [...start], out: Written[] = [];
  for (let i = 0; i < count; i++) {
    const list = choices(reader.read(ids), sampling);
    const id = pick(list, u());
    out.push({ id, p: list.find((c) => c.id === id)!.p });
    ids.push(id);
  }
  return out;
}

/** The average surprise of a text, in nats: −mean ln p(each token | the ones before). */
export function surprise(llm: Llm, ids: number[]): number {
  const reader = llm.reader();
  let sum = 0;
  for (let i = 1; i < ids.length; i++) sum -= Math.log(softmax(reader.read(ids.slice(0, i)))[ids[i]]);
  return sum / (ids.length - 1);
}
