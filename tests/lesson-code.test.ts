// ── The C++ printed in the lessons ────────────────────────────────────────────
// Compiles the code blocks as readers see them and checks what they compute.
// Skipped where there is no g++.

import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { codeBlock } from "./sources";

const skip = spawnSync("g++", ["--version"]).status === 0 ? false : "no g++ here";

/** Compiles and runs a program; returns the numbers it prints. */
function run(code: string): number[] {
  const dir = mkdtempSync(join(tmpdir(), "lesson-code-"));
  try {
    writeFileSync(join(dir, "a.cpp"), code);
    const exe = join(dir, "a.exe");
    execFileSync("g++", ["-std=c++17", "-Wall", "-Wextra", "-Werror", join(dir, "a.cpp"), "-o", exe]);
    return execFileSync(exe, { encoding: "utf8" }).trim().split(/\s+/).map(Number);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const HEAD = "#include <algorithm>\n#include <cmath>\n#include <cstdio>\n#include <optional>\n";

test("spring: sub-steps settle where one step per frame explodes", { skip }, () => {
  const file = "src/lib/tracks/gamedev/chapters/motion.tsx";
  const spring = codeBlock(file, "spring.hpp").split("// In the fixed update")[0];
  const cases = [[6, 2], [2, 0.5], [20, 3], [15, 1]];
  const out = run(`${HEAD}${spring}${codeBlock(file, "spring_substeps.cpp")}
int main() {
    Spring one; one.freq = 6; one.zeta = 2;
    for (int i = 0; i < 20; ++i) one.step(1, 1 / 60.f);
    printf("%g ", one.x);
    const float cases[][2] = {${cases.map((c) => `{${c}}`)}};
    for (auto& c : cases) {
        Spring s; s.freq = c[0]; s.zeta = c[1];
        float most = 0;
        for (int i = 0; i < 600; ++i) { update(s, 1, 1 / 60.f); most = std::max(most, std::fabs(s.x)); }
        printf("%g %g ", s.x, most);
    }
}`);
  assert.ok(Math.abs(out[0]) > 8000, "the lesson says the plain step is more than 8000 units away");
  cases.forEach((c, i) => {
    assert.ok(Math.abs(out[1 + 2 * i] - 1) < 1e-3, `f, ζ = ${c}: ends at ${out[1 + 2 * i]}`);
    assert.ok(out[2 + 2 * i] < 1.5, `f, ζ = ${c}: reaches ${out[2 + 2 * i]}`);
  });
});

test("spring: the limit in the lesson is where the plain step starts to explode", { skip }, () => {
  const spring = codeBlock("src/lib/tracks/gamedev/chapters/motion.tsx", "spring.hpp").split("// In the fixed update")[0];
  const zetas = [0, 0.5, 1, 2];
  const hz = zetas.map((z) => (2 * (Math.sqrt(1 + z * z) - z) * 60) / (2 * Math.PI));
  const out = run(`${HEAD}${spring}
int main() {
    const float cases[][2] = {${zetas.flatMap((z, i) => [0.97, 1.03].map((k) => `{${(hz[i] * k).toFixed(4)}f, ${z}}`))}};
    for (auto& c : cases) {
        Spring s; s.freq = c[0]; s.zeta = c[1];
        for (int i = 0; i < 400; ++i) s.step(1, 1 / 60.f);
        printf("%d ", std::isfinite(s.x) && std::fabs(s.x) < 100);
    }
}`);
  assert.deepEqual(out, zetas.flatMap(() => [1, 0]));
});

test("ray against sphere: ahead, behind, inside, beside and grazing", { skip }, () => {
  const glm = "namespace glm { struct vec3 { float x, y, z; }; vec3 operator-(vec3 a, vec3 b) { return {a.x-b.x, a.y-b.y, a.z-b.z}; } float dot(vec3 a, vec3 b) { return a.x*b.x + a.y*b.y + a.z*b.z; } }\n";
  const out = run(`${HEAD}${glm}struct Ray { glm::vec3 origin, dir; };
${codeBlock("src/lib/tracks/opengl/chapters/picking.tsx", "ray_sphere.cpp")}
int main() {
    const glm::vec3 centers[] = {{5, 0, 0}, {-5, 0, 0}, {0.5f, 0, 0}, {5, 3, 0}, {5, 1, 0}};
    for (auto c : centers) { auto t = raySphere({{0, 0, 0}, {1, 0, 0}}, c, 1); printf("%g ", t ? *t : -1.f); }
}`);
  assert.deepEqual(out, [4, -1, 1.5, -1, 5]);
});

test("Dijkstra: the sample graph, and the negative weight the printed code repairs", { skip }, () => {
  const dir = "src/lib/tracks/algorithms/chapters";
  const out = run(`${HEAD}${codeBlock(`${dir}/graphs.tsx`, "graph.cpp")}
${codeBlock(`${dir}/shortest-paths.tsx`, "dijkstra.cpp")}
int main() {
    std::vector<long long> dist; std::vector<int> parent;
    Graph s(8);
    const int e[][3] = {{0,1,4},{0,4,7},{1,2,5},{1,5,3},{4,5,5},{2,5,1},{2,3,7},{2,6,4},{5,6,4},{3,7,3},{6,7,5},{3,6,8}};
    for (auto& x : e) s.addEdge(x[0], x[1], x[2]);
    dijkstra(s, 0, dist, parent);
    for (long long d : dist) printf("%lld ", d);
    Graph g(3);
    g.addArc(0, 1, 2); g.addArc(0, 2, 3); g.addArc(2, 1, -2);
    dijkstra(g, 0, dist, parent);
    printf("%lld %lld", dist[1], dist[2]);
}`);
  assert.deepEqual(out, [0, 4, 8, 15, 7, 7, 11, 16, 1, 3]);
});
