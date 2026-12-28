// ── Numbers in generated C++ ──────────────────────────────────────────────────
// What a figure shows may be rounded to two decimals; the code it offers to copy
// may not, or a 45° rotation (0.71 instead of 0.707107) would scale by 1.0082.

/** A C++ float literal with six decimals, the precision of a float, without trailing zeros: 0.707107f, 1.0f. */
export function cppFloat(n: number): string {
  const s = String(+n.toFixed(6) || 0);
  return `${/[.e]/.test(s) ? s : `${s}.0`}f`;
}
