// ── Formulas in Portuguese ────────────────────────────────────────────────────
// lib/tracks/texLocal.ts: decimal commas, list separators and the words inside
// the formulas; and the automatic symbol links (components/lesson/texLink.ts).

import assert from "node:assert/strict";
import { test } from "node:test";
import { autoLink } from "@/components/lesson/texLink";
import { render } from "@/components/lesson/texRender";
import { portugueseTex } from "@/lib/tracks/texLocal";
import { TEX_LABELS, TEX_WORDS } from "@/lib/tracks/texWords";
import { files, read } from "./sources";

const r = String.raw;
const check = (cases: [string, string][]) => {
  for (const [tex, pt] of cases) assert.equal(portugueseTex(tex), pt);
};

test("decimals get a comma, and the numbers of a list a semicolon", () => check([
  [r`\pi \approx 3.14`, r`\pi \approx 3{,}14`],
  [r`(0.5,\ 2)`, r`(0{,}5;\ 2)`],
  [r`(1, 2)`, r`(1, 2)`],
  [r`\{0, 0.5, 1\}`, r`\{0; 0{,}5; 1\}`],
  [r`x \in [0, 1.5)`, r`x \in [0; 1{,}5)`],
  [r`\operatorname{clamp}(f(a, b), 0.2, 1)`, r`\operatorname{clamp}(f(a; b); 0{,}2; 1)`],
  [r`\sym{w0}{p_{HG}(\mu}, 0.6)`, r`\sym{w0}{p_{HG}(\mu}; 0{,}6)`],
  [r`0.2126,\ 0.7152,\ 0.0722`, r`0{,}2126;\ 0{,}7152;\ 0{,}0722`],
  [r`a = 0.5, \quad b = 2`, r`a = 0{,}5, \quad b = 2`],
  [r`(P^2)_{0,2} = 0.1587`, r`(P^2)_{0,2} = 0{,}1587`],
  [r`x_{(0,1)} + 0.5`, r`x_{(0,1)} + 0{,}5`],
]));

test("sizes and names keep their dots", () => check([
  [r`a \\[0.5em] b\hspace{1.5em}c\kern0.2em d`, r`a \\[0.5em] b\hspace{1.5em}c\kern0.2em d`],
  [r`\text{stride} = 2 \cdot \text{offset}`, r`\text{stride} = 2 \cdot \text{offset}`],
  [r`v_{\text{noise}} + v_\text{new}`, r`v_{\text{noise}} + v_\text{new}`],
]));

test("words are translated, under a brace too", () => check([
  [r`x \text{ if } x \ge 0.5`, r`x \text{ se } x \ge 0{,}5`],
  [r`\underbrace{\sigma^{2}}_{\text{noise}}`, r`\underbrace{\sigma^{2}}_{\text{ruído}}`],
  [r`V_\text{cylinder}`, r`V_\text{cilindro}`],
  [r`V_\text{cone frustum}`, r`V_\text{tronco de cone}`],
]));

test("no phrase inside a formula is left in English on the Portuguese pages", () => {
  // Names, and beginnings of a line that are the same in both languages
  const NAMES = /^(Reinhard: |Hable: |Phong: |Blinn: |Blinn, |BRDF LUT |MeV fm|I{1,3}: |IV: |Na: |Cl: | min ?|minimax: |bytes? |pixels |smoothstep: |quintic: )$/;
  for (const file of files("src").filter((f) => !/i18n|tracks\/tex|\/Tex\.tsx|texLink/.test(f))) {
    const left = [...read(file).matchAll(/\\{1,2}text\{([^{}$`]*[a-zA-Z]{2}[^{}$`]*)\}/g)].map((m) => m[1])
      .filter((text) => text.includes(" ") && !(text in TEX_WORDS || text in TEX_LABELS || NAMES.test(text)));
    assert.deepEqual(left, [], file);
  }
});

test("a symbol is not linked inside the words of an index", () => {
  const { texs } = autoLink([r`V_\text{cone frustum} = r^2 + V_{\text{r}}`], [["r", ""]]);
  assert.deepEqual(texs, [r`V_\text{cone frustum} = \sym{w0}{r}^2 + V_{\text{r}}`]);
});

// ── What a screen reader gets ─────────────────────────────────────────────────

const CHILDREN: Record<string, number> = { msub: 2, msup: 2, mfrac: 2, munder: 2, mover: 2, mroot: 2, msubsup: 3, munderover: 3 };

/** The MathML elements of `html` with a wrong number of children. */
function brokenMathml(html: string): string[] {
  const open: { name: string; children: number }[] = [];
  const broken: string[] = [];
  for (const [, close, name, empty] of (html.match(/<math[^]*<\/math>/)?.[0] ?? "").matchAll(/<(\/?)([a-z]+)[^>]*?(\/?)>/g)) {
    if (close) {
      const e = open.pop()!;
      if (e.name in CHILDREN && e.children !== CHILDREN[e.name]) broken.push(e.name);
      continue;
    }
    if (open.length) open[open.length - 1].children++;
    if (!empty) open.push({ name, children: 0 });
  }
  return broken;
}

test("an operator alone in an index or a fraction gives valid MathML", () => {
  for (const tex of [r`v_{\max}`, r`x_{\max}^2`, r`\frac{a}{\det}`, r`\frac{\det}{a}`, r`\sym{a}{\lambda_{\min}}`, r`\max(a, b)`, r`\max_i x_i`]) {
    assert.deepEqual(brokenMathml(render(tex, true)), [], tex);
  }
  assert.match(render(r`\sin x`, false), /<mo>\u2061<\/mo>/, "between a function and its argument the sign stays");
});

test("every formula written in the lessons renders, in both languages", () => {
  let count = 0;
  for (const file of files("src/lib/tracks").filter((f) => /\/chapters\//.test(f))) {
    // Where formulas go: tex, a "where" line, the body of <Equation>, <Tex>. Those with a value in the middle are left out
    for (const [, tex] of read(file).matchAll(/(?:\btex: |\btex=\{|\[|^\s*\{|<Tex>\{)r`([^`$]+)`/gm)) {
      for (const shown of [tex, portugueseTex(tex)]) {
        const html = render(shown, true);
        assert.doesNotMatch(html, /katex-error/, `${file}: ${shown}`);
        assert.deepEqual(brokenMathml(html), [], `${file}: ${shown}`);
      }
      count++;
    }
  }
  assert.ok(count > 3000, `only ${count} formulas found`);
});
