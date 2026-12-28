// ── Figure settings: generated code, change of language, error reports ────────

import assert from "node:assert/strict";
import { test } from "node:test";
import { rotation } from "@/components/lesson/figures/basis/basisScene";
import { cppFloat } from "@/components/lesson/kit/cppFloat";
import { changedSettings, registerSettings } from "@/components/lesson/kit/liveSettings";
import { pagePath } from "@/lib/report/issue";
import { springFromLink, springToLink, SPRING_START } from "@/components/lesson/figures/gamedev/springLink";
import * as physics from "@/components/lesson/figures/physics/physicsLinks";
import { files, read } from "./sources";

// Links people have already sent: these texts must keep opening the same settings
test("physics and spring links: the format, the way back, and mangled links", () => {
  const { projectileToLink, projectileFromLink, circularToLink, circularFromLink, pendulumToLink, pendulumFromLink } = physics;
  const shot = { deg: 60, v0: 12.5, h: 8, planet: "mars", shadows: false, comps: true, drag: true } as const;
  assert.equal(projectileToLink(shot), "d60_v12.5_h8_g2_o6");
  assert.deepEqual(projectileFromLink("d60_v12.5_h8_g2_o6"), shot);
  const car = { mode: "curve", r: 0.8, v: 6.5, m: 0.45, R: 35, vc: 22, mu: 0.4 } as const;
  assert.equal(circularToLink(car), "k1_r0.8_v6.5_m0.45_c35_s22_f0.4");
  assert.deepEqual(circularFromLink("k1_r0.8_v6.5_m0.45_c35_s22_f0.4"), car);
  assert.equal(pendulumToLink(120), "d120");
  assert.equal(pendulumFromLink("d120"), 120);
  const spring = { f: 3.4, z: 1.25, target: 0.1 };
  assert.equal(springToLink(spring), "f3.4_z1.25_x0.1");
  assert.deepEqual(springFromLink("f3.4_z1.25_x0.1"), spring);

  for (const junk of ["", "junk", "d_v_", "dNaN"]) {
    assert.deepEqual(projectileFromLink(junk), physics.PROJECTILE_START);
    assert.deepEqual(circularFromLink(junk), physics.CIRCULAR_START);
    assert.equal(pendulumFromLink(junk), physics.PENDULUM_START);
    assert.deepEqual(springFromLink(junk), SPRING_START);
  }
  assert.equal(pendulumFromLink("d999"), 175);
  assert.equal(projectileFromLink("v-4_g9").v0, 5);
  assert.equal(projectileFromLink("v-4_g9").planet, "mars");
});

test("every shared figure has its own name in the address", () => {
  const ids = files("src/components/lesson/figures").flatMap((f) => [...read(f).matchAll(/export const [A-Z]+_LINK = "([^"]+)"/g)].map((m) => m[1]));
  assert.ok(ids.length >= 6);
  assert.equal(new Set(ids).size, ids.length);
});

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
