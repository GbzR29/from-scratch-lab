// ── Decimal comma ─────────────────────────────────────────────────────────────
// Many table cells are plain numbers or short maths, written once for every
// language. Portuguese writes 0,65 and separates the numbers of a list with a
// semicolon: (0,6; 0,1). LessonTable passes its cells through here.
// Code and version numbers keep their dots.

// Words that do appear next to a number; with any other word the cell is prose
// (translated through tx), code or a product name
const MATHS = /^(sin|cos|tan|arctan|ln|log|exp|step|det|max|min|top|greedy|UCB|SSE|atm|mol|MeV|GeV|kPa|kHz|MHz|rad|cent|cents)$/;
const CODE = /[a-z]_[a-z]|[{}"`#\\*]|::|\/\/|->|\d\.?\d*f\b|\w-\d|\d - |\/ \d+\.0\b/;
const DECIMAL = /(?<![\w.])(\d+)\.(\d+)(?![\w.]*\.\d)/g;

/** The cell with decimal commas, or the cell itself when it is not plain maths. */
export function decimalComma(cell: string): string {
  if (!/\d\.\d/.test(cell) || CODE.test(cell)) return cell;
  if ((cell.match(/[A-Za-z]{3,}(?![₀-₉A-Za-z])/g) ?? []).some((word) => !MATHS.test(word))) return cell;
  return cell
    .replace(/(?<=[\d°%]), +(?=[−+±]?\d)/g, "; ")   // before the decimals get commas of their own
    .replace(DECIMAL, "$1,$2");
}

// ── The text of a figure ──────────────────────────────────────────────────────

const FUNCTIONS = /^(arc)?(sin|cos|tan)$|^(asin|acos|atan2?|ln|log|exp|max|min|det|sqrt|floor|Var|cov)$/;
const FIGURE_CODE = /[{}`#]|;\s*$|::|\/\/|->|==|\bgl_|\bvec[234]\(|\d\.?\d*f\b|\bNaN\b/;
// OpenGL 4.6, GLSL ES 3.00, gcc 14.2, CC-BY 3.0; and 3.30 core
const VERSION = /(?:\b(?:OpenGL|GLSL|WebGL|ES|Vulkan|SPIR-V|gcc|GCC|clang|Clang|CMake|MSVC|SDL|SDXL|Diffusion|glTF|CC-BY|Core|versão)|\+\+) ?$/;
const QUANTITY = /^ ?(?:%|ms|fps)/;
const FIGURE_DECIMAL = /(?<![A-Za-z\d.])(\d+)\.(\d+)(?![\w.]*\.\d)/g;   // log_2.00 too
const VERSION_AFTER = /^\+|^ (?:core|es|Vulkan|de desktop)\b/;

/**
 * The text of a label or readout with decimal commas and, between the numbers of
 * a list, semicolons. Each change swaps one character for another, so the text
 * keeps its length. `prose`: a sentence, whose author already wrote the numbers in
 * Portuguese: 1.000 is a thousand there, and in a readout it is one.
 */
export function decimalText(text: string, prose = false): string {
  if (!/\d[.,] ?[−+±-]?\d/.test(text) || FIGURE_CODE.test(text)) return text;
  if ([...text.matchAll(/([A-Za-z]\w{2,})\((?!\))/g)].some(([, name]) => !FUNCTIONS.test(name))) return text;
  const out = text.replace(FIGURE_DECIMAL, (number: string, whole: string, part: string, at: number) => {
    const after = text.slice(at + number.length);
    const version = VERSION_AFTER.test(after) || (VERSION.test(text.slice(0, at)) && !QUANTITY.test(after));
    return version || (prose && part.length === 3 && whole !== "0") ? number : `${whole},${part}`;
  });
  const separate = (list: string) => /\d,\d/.test(list) ? list.replace(/(?<=[\d°%]),(?= +[−+±-]?\d)/g, ";") : list;
  return prose ? out.replace(/\([^()]*\)/g, separate) : separate(out);
}
