// ── Formulas in Portuguese ────────────────────────────────────────────────────
// Every formula is written once, in English notation. On a Portuguese page this
// turns its TeX into what a Brazilian textbook prints: 3{,}14 instead of 3.14,
// semicolons between the numbers of a list, (0{,}5;\ 2), and the words that
// link the symbols ("if", "area under") from texWords.ts. Names stay as they
// are, in \text{} too: \text{stride} is the stride of the code beside it.
// Tex.tsx calls it last, once the symbols are linked.

import { TEX_LABELS, TEX_SHAPES, TEX_WORDS } from "./texWords";

// Sizes, which KaTeX reads with a dot: \\[0.5em], \hspace{0.5em}, \kern0.5em
const SIZE = /^(?:\\\\\[[^\]]*\]|\\(?:hspace|vspace|kern|mkern|hskip|mskip|rule|raisebox)\*?\s*(?:\{[^}]*\}|-?[\d.]+\s*[a-z]{2}))/;
const TEXT = /^\\text\{((?:[^{}]|\{[^{}]*\})*)\}/;
const COMMAND = /^\\(?:[a-zA-Z]+|[^])/;
// After the comma of a number list: another number, maybe in a colour, or the dots that go on with it
const NEXT_NUMBER = /^,(?:\\[ ,;:!]|\s|~)*(?:\\[a-z]*dots|(?:\\[a-z]+\{(?:[\w ]+\}\{)?)?[-+]?\d)/;

/** Whether the `_` or `^` at `at` labels an \underbrace or \overbrace. */
function labelsBrace(tex: string, at: number): boolean {
  if (tex[at - 1] !== "}") return false;
  let depth = 0;
  for (let i = at - 1; i >= 0; i--) {
    if (tex[i] === "}") depth++;
    else if (tex[i] === "{" && --depth === 0) return /\\(?:under|over)brace$/.test(tex.slice(0, i));
  }
  return false;
}

function word(tex: string, at: number, text: string): string {
  const index = tex.slice(0, at).match(/[_^]\{?$/);
  const label = index && labelsBrace(tex, index.index!) ? TEX_LABELS[text] : undefined;
  // One word in an index is part of a symbol (v_light), not of a sentence
  const known = index && !text.includes(" ") ? label ?? TEX_SHAPES[text] : label ?? TEX_WORDS[text];
  return known ?? text.replace(/(\d)\.(?=\d)/g, "$1,");
}

type Group = { commas: number[]; decimal: boolean; index: boolean };

/** The TeX of one formula as a Portuguese page shows it. */
export function portugueseTex(tex: string): string {
  const out: string[] = [];
  const top: Group = { commas: [], decimal: false, index: false };
  const stack: Group[] = [];           // open brackets, and the braces of an index: x_{0,2}
  const braces: boolean[] = [];        // for each open brace, whether it is an index
  const open = (index: boolean) => stack.push({ commas: [], decimal: false, index });
  const close = () => {
    const group = stack.pop();
    if (!group) return;
    const outer = stack[stack.length - 1];
    // Brackets inside brackets share one separator: f(0{,}5; g(1; 2))
    if (outer && !outer.index && !group.index) {
      outer.commas.push(...group.commas);
      outer.decimal ||= group.decimal;
    } else if (group.decimal) for (const i of group.commas) out[i] = ";";
  };

  for (let i = 0; i < tex.length; i++) {
    const c = tex[i];
    const group = stack[stack.length - 1] ?? top;
    if (c === "\\") {
      const rest = tex.slice(i);
      const text = rest.match(TEXT);
      const whole = text?.[0] ?? rest.match(SIZE)?.[0] ?? rest.match(COMMAND)?.[0] ?? c;
      out.push(text ? `\\text{${word(tex, i, text[1])}}` : whole);
      if (whole === "\\{") open(false);
      else if (whole === "\\}") close();
      i += whole.length - 1;
      continue;
    }
    if (c === "{") {
      const index = /[_^]/.test(tex[i - 1] ?? "");
      braces.push(index);
      if (index) open(true);
    } else if (c === "}") {
      if (braces.pop()) {
        while (stack.length && !stack[stack.length - 1].index) close();   // brackets left open inside the index
        close();
      }
    } else if (c === "(" || c === "[") open(false);
    else if ((c === ")" || c === "]") && !group.index) close();
    if (c === "." && /\d/.test(tex[i - 1] ?? "") && /\d/.test(tex[i + 1] ?? "")) {
      group.decimal = true;
      out.push("{,}");
      continue;
    }
    if (c === "," && group !== top) group.commas.push(out.length);
    out.push(c);
  }
  while (stack.length) close();
  return separateLists(out.join(""));
}

/** The separators of number lists outside brackets: 0{,}2,\ 0{,}7 becomes 0{,}2;\ 0{,}7. */
function separateLists(tex: string): string {
  if (!tex.includes("{,}")) return tex;
  const out = [...tex];
  let depth = 0;
  let commas: number[] = [];
  let decimal = false;
  const flush = () => {
    if (decimal) for (const i of commas) out[i] = ";";
    commas = [];
    decimal = false;
  };
  for (let i = 0; i < tex.length; i++) {
    if (tex.startsWith("{,}", i)) { decimal = true; i += 2; continue; }
    if (tex[i] === "\\" && /[^a-zA-Z]/.test(tex[i + 1] ?? "")) { i++; continue; }
    if (/[([]/.test(tex[i])) depth++;
    else if (/[)\]]/.test(tex[i])) depth--;
    else if (depth <= 0 && tex[i] === "," && /\d\}*$/.test(tex.slice(0, i)) && NEXT_NUMBER.test(tex.slice(i))) commas.push(i);
    else if (/[=&<>]/.test(tex[i]) || tex.startsWith("quad", i)) flush();
  }
  flush();
  return out.join("");
}
