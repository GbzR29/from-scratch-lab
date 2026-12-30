import katex from "katex";

// ── LaTeX for lessons ─────────────────────────────────────────────────────────
// Rendered to HTML on the server with KaTeX, so formulas appear with the page
// and never shift the layout. Colour macros map to CSS classes (see
// globals.css → .tx-*), so a symbol is the same colour here and in the figures
// in both themes:
//   \red{…} \green{…} \blue{…} \amber{…} \purple{…} \cyan{…} \muted{…}
// A few shorthands keep lighting formulas short:
//   \vN \vL \vV \vR \vH   bold unit vectors n̂, l̂, v̂, r̂, ĥ in their figure colours
//   \dotp{a}{b}           a · b
// Linked symbols: \sym{id}{…} marks a symbol. Pointing at it (or tapping it)
// lights it up everywhere in the same equation, together with the "where"
// line whose symbol carries the same \sym id, and the other way round.
//   • Colour comes for free: every id explained in the "where" list gets its
//     own colour, in the formula and in its line alike, unless its TeX already
//     picks one (\sym{now}{\amber{X_n}}).
//   • One symbol can belong to several groups: \sym{r2 e21 e22}{c}. The first
//     id is the one pointing at it lights; the others make it light up when
//     any of those ids is lit (see texMatrix.ts: an entry of a product lights
//     its row and its column). Its colour is that of its first coloured id.

const MACROS: Record<string, string> = {
  "\\sym": "\\htmlData{sym=#1}{#2}",
  "\\red": "\\htmlClass{tx-red}{#1}",
  "\\green": "\\htmlClass{tx-green}{#1}",
  "\\blue": "\\htmlClass{tx-blue}{#1}",
  "\\amber": "\\htmlClass{tx-amber}{#1}",
  "\\purple": "\\htmlClass{tx-purple}{#1}",
  "\\cyan": "\\htmlClass{tx-cyan}{#1}",
  "\\muted": "\\htmlClass{tx-muted}{#1}",
  "\\vN": "\\green{\\hat{\\mathbf{n}}}",
  "\\vL": "\\amber{\\hat{\\mathbf{l}}}",
  "\\vV": "\\blue{\\hat{\\mathbf{v}}}",
  "\\vR": "\\red{\\hat{\\mathbf{r}}}",
  "\\vH": "\\purple{\\hat{\\mathbf{h}}}",
  "\\dotp": "{#1}\\cdot{#2}",
};

/** \sym id → colour class, for the symbols of one card (see symColors). */
export type SymColors = Map<string, string>;

// MathML elements whose children are slots (base, index; numerator, denominator)
const SLOTS = /^(msub|msup|msubsup|munder|mover|munderover|mfrac|mroot)$/;
const APPLY = "<mo>\u2061</mo>";

/**
 * KaTeX writes an invisible "function application" sign after \max, \min or
 * \det. When the name is a whole index or denominator (v_{\max}) the sign becomes
 * one child too many, and a screen reader gets a broken formula: drop it there.
 */
function validMathml(html: string): string {
  if (!html.includes(APPLY)) return html;
  const open: string[] = [];
  return html.replace(/<mo>\u2061<\/mo>|<(\/?)(m[a-z]*)\b[^>]*>/g, (tag, close: string | undefined, name: string | undefined) => {
    if (!name) return SLOTS.test(open[open.length - 1] ?? "") ? "" : tag;
    if (close) open.pop();
    else if (!tag.endsWith("/>")) open.push(name);
    return tag;
  });
}

export function render(tex: string, display: boolean, colors?: SymColors): string {
  const html = validMathml(katex.renderToString(tex, {
    displayMode: display,
    throwOnError: false,          // a typo shows red source instead of crashing the page
    strict: false,
    macros: { ...MACROS },
    trust: ctx => ctx.command === "\\htmlClass" || ctx.command === "\\htmlData",
  }));
  if (!colors?.size) return html;
  // KaTeX writes \htmlData as <span class="enclosing" data-sym="…">: colour it by its first id that has a colour
  return html.replace(/class="enclosing" data-sym="([\w -]+)"/g, (m, ids: string) => {
    const c = ids.split(" ").map(id => colors.get(id)).find(Boolean);
    return c ? `class="enclosing ${c}" data-sym="${ids}"` : m;
  });
}
