// ── Settings carried in links ─────────────────────────────────────────────────
// People have sent these links: the exact texts below must keep opening.

import assert from "node:assert/strict";
import { test } from "node:test";
import { basisFromLink, basisToLink, presetOf, type BasisState } from "@/components/lesson/figures/basis/basisLink";
import { PRESETS, rank, rotation } from "@/components/lesson/figures/basis/basisScene";
import { tuningFromLink, tuningToLink } from "@/components/lesson/figures/gamedev/platformerLink";
import { pageAddress, reportHref } from "@/lib/reportIssue";

const all = { v: true, shape: true, area: true };

test("matrix link: what is sent is what opens", () => {
  const state: BasisState = { m: { a: 1.5, b: -0.3, c: 0, d: 0.0001 }, vec: { x: -2, y: 0.5 }, show: { v: false, shape: true, area: false } };
  assert.equal(basisToLink(state), "a1.5_b-0.3_c0_d0.0001_x-2_y0.5_o2");
  assert.deepEqual(basisFromLink("a1.5_b-0.3_c0_d0.0001_x-2_y0.5_o2"), state);
});

test("matrix link: it keeps the rank, and every preset stays itself", () => {
  const send = (m: BasisState["m"]) => basisFromLink(basisToLink({ m, vec: { x: 2, y: 1 }, show: all })).m;
  for (const p of PRESETS) {
    assert.equal(rank(send(p.m)), rank(p.m), p.id);
    assert.equal(presetOf(send(p.m))?.id, p.id);
  }
  assert.equal(rank(send({ a: 0.0001, b: 0, c: 0, d: 0.0001 })), 2);
  for (const deg of [-120, 1, 30, 179]) assert.deepEqual(presetOf(send(rotation(deg))), { id: "rotate", angle: deg });
});

test("matrix link: a mangled one still opens, inside the limits", () => {
  const start = basisFromLink("");
  assert.deepEqual(start, { m: { a: 1, b: 0, c: 0, d: 1 }, vec: { x: 2, y: 1 }, show: all });
  assert.deepEqual(basisFromLink("aNaN_bfoo_<c>_d1e9_o"), start);
  assert.equal(basisFromLink("a900").m.a, 5);
});

test("jump link: old links open the same", () => {
  const link = "h3.2_t0.35_c0.1_b0.12_a0.8_f1.6_o11";
  assert.equal(tuningToLink(tuningFromLink(link)), link);
});

test("report link: the issue carries the page, never tracking or labels", () => {
  const url = pageAddress("https://www.fromscratchlab.com/pt/simulators/matrix-basis?utm_source=x&matrix=a1_b1&fbclid=y#arrived-here", "reading-here");
  assert.equal(url, "https://www.fromscratchlab.com/pt/simulators/matrix-basis?matrix=a1_b1#reading-here");
  const issue = new URL(reportHref({ place: "C++/pointers", title: "Ponteiros & memória (C/C++)", url, section: { id: "reading-here", text: "Aritmética + #2" }, lang: "pt" }));
  assert.equal(issue.origin + issue.pathname, "https://github.com/GbzR29/from-scratch-lab/issues/new");
  assert.deepEqual([...issue.searchParams.keys()], ["title", "body"]);
  assert.equal(issue.searchParams.get("title"), "C++/pointers: ");
  for (const part of ["Ponteiros & memória (C/C++)", url, "Aritmética + #2"]) assert.ok(issue.searchParams.get("body")!.includes(part), part);
});
