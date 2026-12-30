// ── Formulas in Portuguese ────────────────────────────────────────────────────
// lib/tracks/texLocal.ts: decimal commas, list separators and the words inside
// the formulas; and the automatic symbol links (components/lesson/texLink.ts).

import assert from "node:assert/strict";
import { test } from "node:test";
import { autoLink } from "@/components/lesson/texLink";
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
