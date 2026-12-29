// ── The machine that guesses your next press ─────────────────────────────────
// Used by /explore/random and explained in the lesson "Chains with Memory". Each
// reader below takes a different memory as its state (nothing, the last press, the
// last two…) and counts what came after that state before, like a Markov chain whose
// matrix is filled in as you play. Their opinions are averaged, and the ones that
// have been right weigh more.

/** One press: 0 = left, 1 = right. */
export type Press = 0 | 1;

/**
 * What it believes before knowing anything about this person: the chance of switching
 * sides after 1, 2, 3 or more equal presses in a row. A coin has 0.5 in all; people
 * asked to imitate one switch too often, and more so the longer the run.
 */
export const HABIT = [0.55, 0.65, 0.75];
/** How many imaginary presses that first belief is worth. */
export const BELIEF = 6;
/** Trust fades towards even by this power each press, so a reader that was wrong early can come back. */
const FADE = 0.97;

/** Equal presses in a row at the end. */
export function runAtEnd(s: readonly Press[]): number {
  let n = 0;
  while (n < s.length && s[s.length - 1 - n] === s[s.length - 1]) n++;
  return n;
}

/**
 * `memory`: how many of the last presses are its state. A "switch" reader only looks at
 * their shape (left-right-right is the same as right-left-left) and counts how often
 * the side changed; a "right" reader keeps the sides apart and counts the rights.
 */
type Reader = { memory: number; counts: "switch" | "right" };
const READERS: Reader[] = [
  ...[1, 2, 3, 4, 5].map((memory): Reader => ({ memory, counts: "switch" })),
  ...[0, 2, 3].map((memory): Reader => ({ memory, counts: "right" })),
];

/** The state as a number: a 1, then the last presses as bits (so 01 and 1 are different states). */
function stateOf(s: readonly Press[], { memory, counts }: Reader): number {
  const k = Math.min(memory, s.length), flip = counts === "switch" && s[s.length - 1] === 0 ? 1 : 0;
  let n = 1;
  for (let i = s.length - k; i < s.length; i++) n = n * 2 + (s[i] ^ flip);
  return n;
}

export type Guesser = {
  /** The side it expects next. */
  guess: () => Press;
  /** Tells it what was pressed. */
  learn: (p: Press) => void;
};

export function createGuesser(): Guesser {
  const s: Press[] = [];
  // For every reader and state: how often what it counts happened, and how often the state came up
  const yes = READERS.map((r) => new Float64Array(2 << r.memory)), all = READERS.map((r) => new Float64Array(2 << r.memory));
  const trust = READERS.map(() => 1);

  /** Each reader's chance that the next press is the right. */
  const opinions = (): number[] => {
    if (!s.length) return READERS.map(() => 0.5);
    const right = s[s.length - 1] === 1;
    const habit = HABIT[Math.min(runAtEnd(s), HABIT.length) - 1];
    return READERS.map((r, i) => {
      const at = stateOf(s, r), counted = r.counts === "right" ? (right ? 1 - habit : habit) : habit;
      const chance = (yes[i][at] + BELIEF * counted) / (all[i][at] + BELIEF);
      return r.counts === "right" || !right ? chance : 1 - chance;
    });
  };

  return {
    guess: () => (opinions().reduce((sum, p, i) => sum + trust[i] * (p - 0.5), 0) >= 0 ? 1 : 0),
    learn(p) {
      opinions().forEach((right, i) => {
        trust[i] = (trust[i] * (p ? right : 1 - right)) ** FADE;
        const at = stateOf(s, READERS[i]);
        all[i][at]++;
        if (READERS[i].counts === "right" ? p === 1 : p !== s[s.length - 1]) yes[i][at]++;
      });
      const top = Math.max(...trust);
      for (let i = 0; i < trust.length; i++) trust[i] /= top;
      s.push(p);
    },
  };
}

/** Plays a whole sequence through a new machine: for each press, whether it was guessed. */
export function play(presses: readonly Press[]): boolean[] {
  const g = createGuesser();
  return presses.map((p) => { const hit = g.guess() === p; g.learn(p); return hit; });
}
