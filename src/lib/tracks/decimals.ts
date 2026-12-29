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
