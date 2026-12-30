// ── Tables and wording ────────────────────────────────────────────────────────
// Numbers in the tables of the Portuguese pages, cells nobody translated, and
// statements that were wrong once and must not come back.

import assert from "node:assert/strict";
import { test } from "node:test";
import ts from "typescript";
import { decimalComma, decimalText } from "@/lib/tracks/decimals";
import { chapterFiles, files, read } from "./sources";

test("Portuguese tables: numbers get a decimal comma, lists a semicolon", () => {
  const cases = {
    "0.3 × 0.2 = 0.06": "0,3 × 0,2 = 0,06",
    "(−0.707, 0, −0.707)": "(−0,707; 0; −0,707)",
    "RR (0.8), RD (0.2)": "RR (0,8), RD (0,2)",
    "ClF₃, 87.5°": "ClF₃, 87,5°",
    "v_WG = +31.5 m/s": "v_WG = +31,5 m/s",
    "0.000 231 7": "0,000 231 7",
  };
  for (const [cell, pt] of Object.entries(cases)) assert.equal(decimalComma(cell), pt);
});

test("Portuguese tables: code, versions and sentences keep their dots", () => {
  for (const cell of ["vec3 c = vec4(1.0);", "glm::radians(45.0f)", "0.1f", "max_of(1, 2.5)", "d / 10.0", "OpenGL 4.6", "SDXL 1.0",
    "sqrt(max(x, 0.0))", "1.0 - x", "1, 2, 3"]) assert.equal(decimalComma(cell), cell);
});

test("Portuguese figures: readouts and labels get decimal commas", () => {
  const cases = {
    "x = 0.5": "x = 0,5",
    "energia E = 1.004": "energia E = 1,004",
    "cat → (1.0, -0.7, 2)": "cat → (1,0; -0,7; 2)",
    "v_A = -1.00, v_B = 3.00 m/s": "v_A = -1,00, v_B = 3,00 m/s",
    "P(X ≤ 2) = 42.3%": "P(X ≤ 2) = 42,3%",
    "y = log_2.00 x": "y = log_2,00 x",
    "OpenGL 10.0 ms": "OpenGL 10,0 ms",
  };
  for (const [text, pt] of Object.entries(cases)) {
    assert.equal(decimalText(text), pt);
    assert.equal(decimalText(pt), pt, "twice is the same as once");
  }
  assert.equal(decimalText("Metade em (0.5, 1) e 1.000 levariam 13.99 ns", true), "Metade em (0,5; 1) e 1.000 levariam 13,99 ns");
});

test("Portuguese figures: code, versions and thousands keep their dots", () => {
  for (const text of ["double price = 2.5;", "max_of(2.5, 1.0)", "vec3(0.1, 0.4, 0.9)", "OpenGL 4.6", "GLSL ES 3.00", "3.30 core", "gcc 14.2",
    "4.000.000 de linhas", "0.5f", "células (1, 2)"]) assert.equal(decimalText(text), text);
});

/** The cells of every LessonTable written as plain strings, outside tx(). */
function plainCells(file: string): string[] {
  const cells: string[] = [];
  const visit = (node: ts.Node, table: boolean) => {
    if (ts.isCallExpression(node) && node.expression.getText() === "tx") return;
    if (ts.isJsxSelfClosingElement(node)) table = node.tagName.getText() === "LessonTable";
    if (table && ts.isStringLiteral(node)) cells.push(node.text);
    ts.forEachChild(node, (child) => visit(child, table));
  };
  visit(ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX), false);
  return cells;
}

test("no table cell of the maths and science tracks is left in English", () => {
  const ENGLISH = /\d.* (to|and|or|with|of|is|at|places?) |^[^=]* (and|or) [^=]*$|\((in|any|on|to) \w+\)/;
  for (const file of chapterFiles().filter((f) => /tracks\/(math|physics|chemistry|music)\//.test(f))) {
    assert.deepEqual(plainCells(file).filter((cell) => ENGLISH.test(cell)), [], file);
  }
});

test("statements that were wrong once stay out, in both languages", () => {
  const WRONG: [string, RegExp][] = [
    ["Windows' warning is not something to click through", /Run anyway|Executar assim mesmo|Executar mesmo assim/i],
    ["comments and white space may come before #version", /#version (must be the very first thing|precisa ser a primeiríssima coisa)/],
    ["one queue does not run frames one at a time", /(frames|quadros) (one after another|um depois do outro) (on|numa) |(ainda executa|runs|executa) (os )?frames (one after another|um depois do outro)/],
    ["glClear is GPU work too", /glDrawArrays (is the only call that makes the GPU|é a única chamada que faz a GPU)/],
  ];
  for (const file of files("src/lib/tracks")) {
    for (const [why, wrong] of WRONG) assert.doesNotMatch(read(file), wrong, `${file}: ${why}`);
  }
});
