// ── A deck against the universe: the numbers ─────────────────────────────────
// Factorials are exact (BigInt); only what goes on screen is rounded.

import type { UrlLang } from "@/lib/tracks/urls";

export const DECK = 52, MOST = 70;

const FACTORIALS = [BigInt(1)];
for (let n = 1; n <= MOST; n++) FACTORIALS.push(FACTORIALS[n - 1] * BigInt(n));
export const factorial = (n: number) => FACTORIALS[n];

const tenTo = (e: number) => BigInt("1" + "0".repeat(e));
/** Atoms in the observable universe: an estimate of the scale, not a count (math.ucr.edu/home/baez/games/games_14.html). */
export const ATOMS = tenTo(80);
export const GOOGOL = tenTo(100);

/** Fewest cards with more orders than `target`. */
export const cardsToPass = (target: bigint) => FACTORIALS.findIndex((f) => f > target);

/** Atoms in the stars of the Milky Way: 5 to 6 · 10¹⁰ solar masses of stars, about 9.4 · 10⁵⁶ atoms in each. */
export const GALAXY_ATOMS = 5.5e10 * 9.4e56;

// ── A fresh shuffle ──────────────────────────────────────────────────────────

/** Fisher–Yates on the browser's cryptographic generator. Math.random keeps 128 bits, too few to reach most orders. */
export function shuffled(): number[] {
  const cards = Array.from({ length: DECK }, (_, i) => i), byte = new Uint8Array(1);
  for (let i = DECK - 1; i > 0; i--) {
    const fair = 256 - (256 % (i + 1));                        // bytes from here on would favour some cards
    do crypto.getRandomValues(byte); while (byte[0] >= fair);
    const j = byte[0] % (i + 1);
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

// ── On screen ────────────────────────────────────────────────────────────────

const LOCALE = { en: "en-US", pt: "pt-BR" };
const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const NAMES: Record<UrlLang, [number, string, string][]> = {
  en: [[1e12, "trillion", "trillion"], [1e9, "billion", "billion"], [1e6, "million", "million"]],
  pt: [[1e12, "trilhão", "trilhões"], [1e9, "bilhão", "bilhões"], [1e6, "milhão", "milhões"]],
};

/** All the digits, in threes, with room for a line to break after each separator. */
export const wholeText = (n: bigint, lang: UrlLang) => n.toLocaleString(LOCALE[lang]).replace(/[.,]/g, "$&\u200b");

/** ["4.27", "69"] for 4.27 × 10⁶⁹ */
export function sci(n: number, lang: UrlLang, digits = 2): [string, string] {
  const [m, e] = n.toExponential(digits).split("e+");
  return [Number(m).toLocaleString(LOCALE[lang], { minimumFractionDigits: digits }), e];
}

/** A multiplier in words, to two digits: 1.2 trillion, 140,000, 43. */
export function timesText(x: number, lang: UrlLang): string {
  const v = Number(x.toPrecision(2));
  if (v >= 1e15) {
    const [m, e] = sci(v, lang, 1);
    return `${m} × 10${[...e].map((d) => SUP[+d]).join("")}`;
  }
  const [unit, one, many] = NAMES[lang].find(([u]) => v >= u) ?? [1, "", ""];
  const n = v / unit;
  return `${n.toLocaleString(LOCALE[lang], { maximumFractionDigits: 1 })} ${n < 2 ? one : many}`.trim();
}

/** What n! still has to be multiplied by to reach `target`. */
export const missing = (n: number, target: bigint) => Number(target) / Number(factorial(n));
