// ── A head-on collision on a line (no drawing) ────────────────────────────────

export type Impact = { ma: number; mb: number; ua: number; ub: number; e: number; wall: boolean };

/**
 * Speeds, momentum and kinetic energy before and after. A is on the left and the
 * normal from A to B is +x. A wall has zero inverse mass and does not move, and
 * its momentum is not in the sums: then `pBefore` and `pAfter` are A's alone.
 */
export function impact({ ma, mb, ua, ub, e, wall }: Impact) {
  const invA = 1 / ma, invB = wall ? 0 : 1 / mb;
  const vbIn = wall ? 0 : ub;
  const vn = vbIn - ua;                       // velocity of B relative to A along the normal
  const approaching = vn < 0;
  const j = approaching ? (-(1 + e) * vn) / (invA + invB) : 0;
  const va = ua - j * invA, vb = vbIn + j * invB;
  return {
    vbIn, approaching, j, va, vb,
    pBefore: ma * ua + (wall ? 0 : mb * vbIn),
    pAfter: ma * va + (wall ? 0 : mb * vb),
    kBefore: 0.5 * ma * ua ** 2 + (wall ? 0 : 0.5 * mb * vbIn ** 2),
    kAfter: 0.5 * ma * va ** 2 + (wall ? 0 : 0.5 * mb * vb ** 2),
  };
}
