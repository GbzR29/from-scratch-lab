// ── The small language models of the Generative AI track ─────────────────────
// public/models/llm-*.bin, run by the page's own code (figures/genai/llm.ts): the
// tokenizer and the network must give what scripts/models/llm_model.py computed.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { choices, pieces, pick, readLlm, softmax, surprise, write, type LlmLang } from "@/components/lesson/figures/genai/llm";
import { SAMPLING_CONTEXTS, START, SURPRISE_TEXTS } from "@/components/lesson/figures/genai/llmTexts";
import { NEXT_TOKEN, nextTokenProbs } from "@/components/home/hero/nextTokenData";
import { encode as encodeChars, nextChar, readGpt } from "@/components/lesson/figures/genai/gptNumpy";

const load = (lang: LlmLang) => {
  const b = readFileSync(`public/models/llm-${lang}.bin`);
  return readLlm(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer);
};
const models = { pt: load("pt"), en: load("en") };

test("pieces: words keep the space before them, a newline stands alone", () => {
  assert.deepEqual(pieces('Elle disse: "Não sei."  E foi--\n2 olhos'),
    ["Elle", " disse", ":", ' "', "Não", " sei", '."', " ", " E", " foi", "--", "\n", "2", " olhos"]);
});

for (const lang of ["pt", "en"] as const) {
  const llm = models[lang];

  test(`${lang}: the tokenizer cuts text as the training script did`, () => {
    assert.deepEqual(llm.encode(llm.test.text), llm.test.ids);
    // characters the books never use (" in Machado, who writes dialogue with dashes) are left out
    const known = new Set(llm.tokens.filter((tok) => [...tok].length === 1));
    assert.equal(llm.decode(llm.test.ids), [...llm.test.text].filter((c) => known.has(c)).join(""));
  });

  test(`${lang}: the network gives the script's probabilities`, () => {
    const p = softmax(llm.reader().read(llm.test.probe));
    llm.test.top.forEach((id, i) => assert.ok(Math.abs(p[id] - llm.test.probs[i]) < 1e-3, `${id}: ${p[id]} vs ${llm.test.probs[i]}`));
  });

  test(`${lang}: reading on from a cache gives what reading from the start gives`, () => {
    const ids = llm.encode(llm.test.text + " " + llm.test.text);
    const kept = llm.reader();
    for (let n = 1; n < ids.length; n++) kept.read(ids.slice(0, n));
    const a = kept.read(ids), b = llm.reader().read(ids);
    a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < 1e-4));
    // a branch: change the last token and read again
    const branch = [...ids.slice(0, -1), ids[0]];
    const c = kept.read(branch), d = llm.reader().read(branch);
    c.forEach((v, i) => assert.ok(Math.abs(v - d[i]) < 1e-4));
  });

  test(`${lang}: one seed writes one text${lang === "pt" ? ", also past the context" : ""}`, () => {
    const start = llm.encode(START[lang]);
    const s = { temperature: 0.8, topK: 40, topP: 0.95 };
    const count = lang === "pt" ? llm.ctx + 8 : 40;              // one model is enough to cross the window
    const a = write(llm, start, count, s, 3);
    assert.deepEqual(a, write(llm, start, count, s, 3));
    assert.notDeepEqual(a.slice(0, 30), write(llm, start, 30, s, 4));
  });
}

test("sampling: temperature 0 always takes the most likely; top-k and top-p cut the rest", () => {
  const logits = Float32Array.from([2, 1, 0, -1, 3]);
  const cold = choices(logits, { temperature: 0, topK: 50, topP: 1 });
  assert.equal(pick(cold, 0.99), 4);
  const k2 = choices(logits, { temperature: 1, topK: 2, topP: 1 });
  assert.deepEqual(k2.filter((c) => c.final > 0).map((c) => c.id), [4, 0]);
  assert.ok(Math.abs(k2.reduce((s, c) => s + c.final, 0) - 1) < 1e-9);
  // top-p: the smallest group of most likely tokens holding at least p
  const p = softmax(logits);
  const top = choices(logits, { temperature: 1, topK: 50, topP: p[4] + 0.01 });
  assert.deepEqual(top.filter((c) => c.final > 0).map((c) => c.id), [4, 0]);
  // a hotter temperature makes the choices flatter
  const hot = choices(logits, { temperature: 2, topK: 50, topP: 1 });
  assert.ok(hot[0].final < choices(logits, { temperature: 1, topK: 50, topP: 1 })[0].final);
});

// ── The numbers the lessons quote (how-llms-write, temperature-top-k-top-p, train-a-language-model) ──

const first = (lang: LlmLang, text: string) => {
  const llm = models[lang];
  return choices(llm.reader().read(llm.encode(text)), { temperature: 1, topK: 1e9, topP: 1 });
};
const share = (lang: LlmLang, text: string, token: string) => first(lang, text).find((c) => models[lang].tokens[c.id] === token)!.p;
const needed = (lang: LlmLang, text: string, p: number) => {
  let sum = 0, n = 0;
  for (const c of first(lang, text)) { if (sum >= p) break; sum += c.p; n++; }
  return n;
};
const near = (got: number, said: number, tol = 0.0005) => assert.ok(Math.abs(got - said) <= tol, `${got} vs ${said}`);

test("lessons: the next-token probabilities quoted", () => {
  near(share("pt", "Capitú olhou para", " mim"), 0.341);
  near(share("pt", "Capitú olhou para", " o"), 0.115);
  near(share("pt", "Capitú olhou para", " ella"), 0.113);
  near(share("pt", "Capitú olhou para", " elle"), 0.085);
  near(share("en", "Holmes looked at", " the"), 0.219);
  near(share("en", "Holmes looked at", " me"), 0.150);
  near(share("en", "Holmes looked at", " his"), 0.148);
});

test("lessons: what top-k and top-p keep", () => {
  near(first("pt", "Capitú olhou para").slice(0, 40).reduce((s, c) => s + c.p, 0), 0.956);
  const [, sure, open] = SAMPLING_CONTEXTS.pt;
  assert.equal(needed("pt", sure, 0.9), 14);
  assert.equal(needed("pt", open, 0.9), 133);
  near(first("pt", open)[0].p, 0.038);
  assert.equal(needed("en", SAMPLING_CONTEXTS.en[1], 0.9), 5);
  assert.equal(needed("en", SAMPLING_CONTEXTS.en[2], 0.9), 88);
});

test("lessons: temperature on the scores 2, 1, 0", () => {
  const z = Float32Array.from([2, 1, 0]);
  const said: [number, number[]][] = [[1, [0.665, 0.245, 0.090]], [0.5, [0.867, 0.117, 0.016]], [2, [0.506, 0.307, 0.186]]];
  for (const [T, p] of said) [...softmax(z, T)].forEach((v, i) => near(v, p[i]));
});

test("lessons: at temperature 0 both models loop", () => {
  const cold = (lang: LlmLang) => models[lang].decode(write(models[lang], models[lang].encode(START[lang]), 60, { temperature: 0, topK: 1024, topP: 1 }, 1).map((w) => w.id));
  assert.ok(cold("pt").split("não posso ser padre").length > 2);
  assert.ok(cold("en").includes("the corner of the corner of the corner"));
});

test("lessons: the perplexities of the surprise figure, and the training curve", () => {
  const ppl = (lang: LlmLang, text: string) => Math.exp(surprise(models[lang], models[lang].encode(text)));
  const said = { pt: [13.2, 171, 271, 2364], en: [87, 3489, 230, 1554] };
  for (const lang of ["pt", "en"] as const) SURPRISE_TEXTS[lang].forEach((text, i) => near(ppl(lang, text), said[lang][i], Number.isInteger(said[lang][i]) ? 0.5 : 0.05));
  const val = (lang: LlmLang) => models[lang].curve.map((c) => c[2]);
  near(val("pt")[0], 6.96, 0.005); near(val("en")[0], 7.01, 0.005);
  near(Math.min(...val("pt")), 3.355, 0.0051); near(Math.min(...val("en")), 3.269, 0.0005);
  assert.equal(models.pt.params, 3454464);
  assert.equal(models.pt.characters, 1186314);
  assert.equal(models.en.characters, 1677615);
  assert.deepEqual(models.pt.samples.map((s) => s.step).slice(0, 4), [0, 60, 250, 1000]);
});

test("home page figure: its scores are the model's, and its 'others' bar adds up the rest", () => {
  for (const lang of ["pt", "en"] as const) {
    const llm = models[lang], { context, top } = NEXT_TOKEN[lang];
    const z = llm.reader().read(llm.encode(context));
    const order = [...z.keys()].sort((a, b) => z[b] - z[a]);
    top.forEach(([word, score], i) => { assert.equal(llm.tokens[order[i]].trim(), word); near(z[order[i]], score, 0.001); });
    for (const T of [0.2, 0.5, 1, 1.5, 2]) {
      const exact = softmax(z, T), shown = nextTokenProbs(lang, T);
      top.forEach((_, i) => near(shown[i], exact[order[i]], 0.001));
      near(shown[8], order.slice(8).reduce((s, i) => s + exact[i], 0), 0.001);
    }
  }
});

// ── The GPT of projects/gpt-numpy (lesson build-a-gpt) ──────────────────────
// The site's copies are what gpt.py wrote (python gpt.py, python gpt.py machado);
// the probabilities below are what gpt.py's own forward() gives for them.

const tiny = (lang: LlmLang) => {
  const b = readFileSync(`public/models/gpt-numpy-${lang}.bin`);
  return readGpt(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer);
};

test("gpt.py's model: the page gives the probabilities Python gave, and the numbers the lesson quotes", () => {
  const said: Record<LlmLang, [string, string, number][]> = {
    en: [["Holmes looked at ", "t", 0.29361], ["Sherlock Holme", "s", 0.99348], ["It was a dark n", "o", 0.7956]],
    pt: [["Capitú olhou para ", "a", 0.18216], ["Capit", "ú", 0.94977], ["Bentinh", "o", 0.95121]],
  };
  const sizes = { en: [88, 355488], pt: [95, 356832] };
  const log = { en: [4.5055, 4.4539, 1.3283, 1.4654], pt: [4.5852, 4.5561, 1.3963, 1.5885] };
  for (const lang of ["en", "pt"] as const) {
    const gpt = tiny(lang);
    for (const [text, char, p] of said[lang]) {
      const probs = nextChar(gpt, encodeChars(gpt, text));
      const best = probs.indexOf(Math.max(...probs));
      assert.equal(gpt.chars[best], char, text);
      near(probs[best], p, 1e-4);
    }
    assert.deepEqual([gpt.chars.length, gpt.params], sizes[lang]);
    const [first, last] = [gpt.log[0], gpt.log.at(-1)!];
    assert.deepEqual([first[1], first[2], last[1], last[2]], log[lang]);
    assert.equal(last[0], 3000);
  }
  near(Math.log(88), 4.477);                 // the first loss is a uniform guess among 88 characters
  near(Math.exp(1.4654), 4.33, 0.005);       // perplexity on unseen text at the end
});
