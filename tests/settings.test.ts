// ── Figure settings: generated code, change of language, error reports ────────

import assert from "node:assert/strict";
import { test } from "node:test";
import { rotation } from "@/components/lesson/figures/basis/basisScene";
import { cppFloat } from "@/components/lesson/kit/cppFloat";
import { changedSettings, registerSettings } from "@/components/lesson/kit/liveSettings";
import { pagePath } from "@/lib/report/issue";
import { files, read } from "./sources";

test("generated C++: a rotation by 45° keeps areas", () => {
  assert.deepEqual([0, -0, 1, -2.5, 0.0001, Math.SQRT1_2, 1e-9].map(cppFloat),
    ["0.0f", "0.0f", "1.0f", "-2.5f", "0.0001f", "0.707107f", "0.0f"]);
  const [a, b, c, d] = Object.values(rotation(45)).map((n) => parseFloat(cppFloat(n)));
  assert.ok(Math.abs(a * d - b * c - 1) < 1e-5);
  assert.ok(Math.abs(c * 5 + d * 5 - 7.071068) < 1e-5);
});

test("generated C++: no figure writes literals rounded for the screen", () => {
  for (const f of files("src/components/lesson/figures")) assert.doesNotMatch(read(f), /fmt\([^)]*\)\}f\b/, f);
});

test("settings travel only when they differ from what the address already says", () => {
  let now = "a1";
  const withdraw = registerSettings("matrix", () => now);
  assert.deepEqual(changedSettings(""), {});
  assert.deepEqual(changedSettings("?matrix=a2"), { matrix: "a1" }, "back to the initial ones, but the link says otherwise");
  now = "a3";
  assert.deepEqual(changedSettings("?matrix=a2"), { matrix: "a3" });
  assert.deepEqual(changedSettings("?matrix=a3"), {});
  assert.equal(pagePath("https://x.y/pt/simulators/matrix-basis?matrix=a2&utm_source=z", "", changedSettings("?matrix=a2")), "/pt/simulators/matrix-basis?matrix=a3");
  withdraw();
  assert.deepEqual(changedSettings(""), {});
});
