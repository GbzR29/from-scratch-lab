// ── The maths behind the figures ──────────────────────────────────────────────

import assert from "node:assert/strict";
import { test } from "node:test";
import { fmtDet, inv, mul, rank, type Mat } from "@/components/lesson/figures/basis/basisScene";
import { impact } from "@/components/lesson/figures/gamedev/impact";
import { candidateAxes, verts } from "@/components/lesson/figures/gamedev/sat";

const mat = (a: number, b: number, c: number, d: number): Mat => ({ a, b, c, d });
const near = (x: number, y: number, eps = 1e-9) => assert.ok(Math.abs(x - y) < eps, `${x} is not ${y}`);

test("matrix: a small determinant still has an inverse", () => {
  for (const k of [0.1, 0.01, 0.001]) {
    const m = mat(k, 0, 0, k), back = inv(m);
    assert.equal(rank(m), 2);
    assert.ok(back);
    const p = mul(back, mul(m, { x: 2, y: -3 }));
    near(p.x, 2); near(p.y, -3);
    assert.notEqual(fmtDet(m), "0.00");
  }
});

test("matrix: a flattened plane is a line, the zero matrix a point", () => {
  for (const m of [mat(1, 2, 0, 0), mat(1, 0, 0, 0), mat(0, 1, 0, 1), mat(0.3, 0.6, 0.1, 0.2)]) {
    assert.equal(rank(m), 1);
    assert.equal(inv(m), null);
  }
  assert.equal(rank(mat(0, 0, 0, 0)), 0);
});

test("impact: two balls keep their total momentum, and their energy only at e = 1", () => {
  for (const e of [0, 0.3, 1]) {
    const r = impact({ ma: 1, mb: 5, ua: 4, ub: -2, e, wall: false });
    near(r.pAfter, r.pBefore);
    near(r.vb - r.va, -e * (r.vbIn - 4));
    if (e === 1) near(r.kAfter, r.kBefore); else assert.ok(r.kAfter < r.kBefore);
  }
});

test("impact: against a wall, A bounces at e times its speed and the wall takes j", () => {
  const r = impact({ ma: 2, mb: 1, ua: 3, ub: -4, e: 0.5, wall: true });
  near(r.va, -1.5); near(r.vb, 0);
  near(r.pBefore - r.pAfter, r.j);
  const other = impact({ ma: 2, mb: 5, ua: 3, ub: 1, e: 0.5, wall: true });
  assert.deepEqual(other, r, "B's mass and speed must not matter");
});

test("separating axis: parallel edges share an axis", () => {
  const shape = (sides: number, rot: number) => verts({ c: { x: 0, y: 0 }, rot, sides, r: 60 });
  const count = (sides: number) => candidateAxes(shape(5, 0.2), shape(sides, 0.6)).length;
  assert.deepEqual([3, 4, 6].map(count), [8, 7, 8]);
});
