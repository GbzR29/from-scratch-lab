// ── The pipeline of /explore/gpu, from bytes to pixels ───────────────────────

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { bufferCode, fragmentGlsl, layoutCode, literal, plain, VERTEX_GLSL } from "@/lib/gpu/code";
import { fragmentShader, inBox, pixel, placeVertex, run, solve, startScene, STILL, vertexShader, type FragmentKind, type Scene } from "@/lib/gpu/pipeline";
import { clipTriangle, edge, toWindow, weigh, type Vec4 } from "@/lib/gpu/raster";
import { fetchAttr, readFloat, toBytes, withBit, withFloat } from "@/lib/gpu/vertexFetch";
import { read } from "./sources";

const KINDS: FragmentKind[] = ["blend", "flat", "stripes", "depth"];
const near = (a: number, b: number, tolerance = 1e-9) => assert.ok(Math.abs(a - b) < tolerance, `${a} ≠ ${b}`);
/** The same "random" numbers every time. */
function dice(seed: number) { let n = seed; return (lo: number, hi: number) => { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return lo + (hi - lo) * (n / 2 ** 32); }; }

test("gpu: floats are stored as little-endian IEEE 754", () => {
  assert.deepEqual([...toBytes([0.5, 1, -2])], [0, 0, 0, 0x3f, 0, 0, 0x80, 0x3f, 0, 0, 0, 0xc0]);
  const one = toBytes([1]);
  assert.equal(readFloat(withBit(one, 3, 7), 0), -1);            // the sign is the top bit of the last byte
  assert.equal(readFloat(withFloat(one, 0, 0.25), 0), 0.25);
  assert.deepEqual(withFloat(one, 4, 9), one);                   // past the end nothing is written
});

test("gpu: the layout decides which bytes each vertex gets", () => {
  const { bytes } = startScene();
  const reads = (size: number, stride: number, offset: number, i: number) => fetchAttr(bytes, { size, stride, offset }, i);
  assert.deepEqual(reads(3, 24, 12, 1).v.map((x) => +x.toFixed(2)), [0.13, 0.77, 0.37, 1]);
  assert.deepEqual(reads(3, 12, 0, 1).v.map((x) => +x.toFixed(2)), [1, 0.27, 0.27, 1]);        // the colour of v0 read as a position
  assert.equal(reads(3, 0, 0, 1).start, 12);
  assert.equal(reads(3, 24, 12, 2).oob, false);
  assert.equal(reads(3, 24, 16, 2).oob, true);
  assert.deepEqual(reads(2, 24, 0, 0).v.slice(2), [0, 1]);
});

test("gpu: clipping leaves only points inside the volume, and mixes the vertices by the same weights", () => {
  const rnd = dice(7);
  let cuts = 0;
  for (let n = 0; n < 400; n++) {
    const tri = [0, 1, 2].map((): Vec4 => [rnd(-2, 2), rnd(-2, 2), rnd(-2, 2), rnd(-0.5, 2)]);
    const poly = clipTriangle(tri);
    if (poly.length > 3) cuts++;
    for (const { clip, share } of poly) {
      for (const k of [0, 1, 2]) assert.ok(Math.abs(clip[k]) <= clip[3] + 1e-9);
      near(share[0] + share[1] + share[2], 1);
      for (const k of [0, 1, 2, 3]) near(clip[k], share[0] * tri[0][k] + share[1] * tri[1][k] + share[2] * tri[2][k]);
    }
  }
  assert.ok(cuts > 50);
  assert.deepEqual(clipTriangle([[NaN, 0, 0, 1], [1, 0, 0, 1], [0, 1, 0, 1]]), []);
});

test("gpu: without perspective the weights are the areas of the edge functions", () => {
  const s: Scene = { ...startScene(), uniforms: STILL }, r = run(s);
  const win = r.clip.map((c) => toWindow({ x: c[0], y: c[1] }, r.width, r.height));
  let inside = 0;
  for (let j = 0; j < r.height; j++) for (let i = 0; i < r.width; i++) {
    const here = weigh(win, { x: i + 0.5, y: j + 0.5 }), f = r.at.get(j * r.width + i);
    assert.equal(!!f, here.inside);
    if (f) { inside++; here.w.forEach((w, k) => near(f.w[k], w)); near(f.depth, 0.5); }
  }
  assert.equal(inside, r.fragments.length);
  // As many centres as area, within what the sides can take
  assert.ok(Math.abs(inside - Math.abs(edge(win[0], win[1], win[2])) / 2) < r.width);
});

test("gpu: every pixel gets one fragment at most, also along the sides that clipping creates", () => {
  const rnd = dice(21);
  for (let n = 0; n < 150; n++) {
    let s: Scene = { ...startScene(), uniforms: { turn: rnd(-3, 3), scale: rnd(0.5, 2), move: rnd(-0.8, 0.8), tilt: rnd(-1, 1) } };
    for (const i of [0, 1, 2]) s = placeVertex(s, i, { x: rnd(-1.5, 1.5), y: rnd(-1.5, 1.5) });
    const r = run(s);
    assert.equal(r.at.size, r.fragments.length);
    for (const f of r.fragments) {
      near(f.w[0] + f.w[1] + f.w[2], 1);
      assert.ok(Math.min(...f.w) > -1e-9 && f.depth >= -1e-9 && f.depth <= 1 + 1e-9);
      // The weights give back the place: the interpolated clip position, divided by its w, is the centre of the pixel
      const at = (k: number) => f.w[0] * r.clip[0][k] + f.w[1] * r.clip[1][k] + f.w[2] * r.clip[2][k];
      const p = toWindow({ x: at(0) / at(3), y: at(1) / at(3) }, r.width, r.height);
      near(p.x, f.i + 0.5, 1e-6); near(p.y, f.j + 0.5, 1e-6); near((at(2) / at(3) + 1) / 2, f.depth, 1e-6);
    }
  }
});

test("gpu: the code of the lesson figures is this one", () => {
  // The figures of "The Graphics Pipeline" and of the VBO and VAO lessons use lib/gpu: nobody writes the sums again
  for (const [file, from] of [["PipelineWalk", "raster"], ["Raster", "raster"], ["VertexLayout", "vertexFetch"], ["FloatBytes", "vertexFetch"]]) {
    assert.match(read(`src/components/lesson/figures/glintro/${file}Figure.tsx`), new RegExp(`from "@/lib/gpu/${from}"`), file);
  }
});

test("gpu: the first scene has something for every stage to do", () => {
  const r = run(startScene());
  assert.ok(r.cut, "a vertex is outside");
  assert.ok(r.clip.some((c) => Math.abs(c[3] - 1) > 0.1), "w is not 1, so the division does something");
  const box = r.fragments.filter((f) => f.stored < 1);
  assert.ok(box.some((f) => f.kept) && box.some((f) => !f.kept), "the grey box hides part of the triangle, not all of it");
});

test("gpu: a byte changes the final picture, and broken numbers draw nothing instead of failing", () => {
  const s = startScene(), before = run(s);
  const picture = (r: ReturnType<typeof run>) => Array.from({ length: r.width * r.height }, (_, k) => pixel(r, k % r.width, Math.floor(k / r.width)).join()).join(";");
  assert.notEqual(picture(run({ ...s, bytes: withBit(s.bytes, 3, 7) })), picture(before));
  for (const x of [NaN, Infinity, 1e38]) for (const at of [0, 8, 12]) {
    const r = run({ ...s, bytes: withFloat(s.bytes, at, x) });
    for (const f of r.fragments) assert.ok(f.color.every((c) => c >= 0 && c <= 1));
  }
  assert.equal(run({ ...s, bytes: withFloat(s.bytes, 0, NaN) }).fragments.length, 0);
});

test("gpu: the depth test keeps the nearer one, and without it the last drawn wins", () => {
  const s = startScene();
  for (const f of run(s).fragments) assert.equal(f.kept, f.depth < f.stored);
  assert.ok(run({ ...s, depthTest: false }).fragments.every((f) => f.kept));
  assert.ok(run({ ...s, boxDepth: 0 }).fragments.every((f) => f.kept === !inBox(f.i, f.j, 32, 20)));
});

test("gpu: a vertex dragged on the drawing goes where the pointer is", () => {
  const s = startScene(), goal = { x: -0.3, y: 0.42 };
  const f = (p: { x: number; y: number }) => { const c = vertexShader([p.x, p.y, 0], s.uniforms); return { x: c[0] / c[3], y: c[1] / c[3] }; };
  const p = solve(f, goal, { x: 0.65, y: -0.45 })!;
  const c = run(placeVertex(s, 1, p)).clip[1];
  near(c[0] / c[3], goal.x, 1e-6); near(c[1] / c[3], goal.y, 1e-6);
  assert.equal(solve(() => ({ x: 0, y: 0 }), goal, { x: 0, y: 0 }), null);
});

test("gpu: the code on screen is valid, and says what the model does", { skip: spawnSync("glslangValidator", ["--version"]).status !== 0 }, () => {
  const dir = mkdtempSync(join(tmpdir(), "gpu-"));
  try {
    const files = [["v.vert", VERTEX_GLSL], ...KINDS.map((k) => [`${k}.frag`, plain(fragmentGlsl(k))])].map(([name, code]) => { writeFileSync(join(dir, name), code); return join(dir, name); });
    const { status, stdout } = spawnSync("glslangValidator", files, { encoding: "utf8" });
    assert.equal(status, 0, stdout);
  } finally { rmSync(dir, { recursive: true, force: true }); }
  assert.match(plain(bufferCode(startScene())), /-0\.6f, -0\.55f, 0\.0f, 1\.0f, 0\.27f, 0\.27f,/);
  assert.match(plain(layoutCode(startScene())), /\(1, 3, GL_FLOAT, GL_FALSE,\s+24, \(void\*\)12\)/);
  assert.deepEqual([0, 1, -0.5, 1e38, 0.001, NaN, -Infinity].map(literal), ["0.0f", "1.0f", "-0.5f", "1.00e38f", "1.00e-3f", "NAN", "-INFINITY"]);
  // gl_FragCoord.y / 4: two dark rows, two light ones
  assert.deepEqual([0.5, 1.5, 2.5, 3.5, 4.5].map((y) => fragmentShader("stripes", [1, 1, 1], y, 0)[0]), [0.35, 0.35, 1, 1, 0.35]);
});
