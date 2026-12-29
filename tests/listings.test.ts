// ── Every listing through a real compiler ─────────────────────────────────────
// A listing is often a piece of a bigger program, so most do not build alone and
// that is fine. Two things must hold for all of them:
//   • C and C++: a listing that shows its #include lines shows every standard one
//     it needs (g++ names the missing header itself; one that includes a file of
//     the lesson, "dataset.h", may get them from there and is left out);
//   • GLSL: a whole shader has no error besides names declared elsewhere.
// Skipped where the compilers are missing (glslangValidator is in the Vulkan SDK).

import assert from "node:assert/strict";
import { execFile, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import ts from "typescript";
import { chapterFiles, read } from "./sources";

type Listing = { where: string; lang: string; name: string; code: string };

/** The CodeBlocks of a chapter, as readers see them. */
function listings(file: string): Listing[] {
  const source = ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found: Listing[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isJsxElement(node) && node.openingElement.tagName.getText() === "CodeBlock") {
      const attr = (name: string) => node.openingElement.attributes.properties
        .find((p): p is ts.JsxAttribute => ts.isJsxAttribute(p) && p.name.getText() === name)?.initializer;
      const text = (name: string) => { const a = attr(name); return a && ts.isStringLiteral(a) ? a.text : ""; };
      const body = node.children.find(ts.isJsxExpression)?.expression;
      const code = body && ts.isNoSubstitutionTemplateLiteral(body) ? body.text
        : body && ts.isTaggedTemplateExpression(body) && ts.isNoSubstitutionTemplateLiteral(body.template) ? body.template.rawText : undefined;
      const line = source.getLineAndCharacterOfPosition(node.getStart()).line + 1;
      if (code) found.push({ where: `${file}:${line}`, lang: text("lang"), name: text("filename"), code });
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

const all = chapterFiles().flatMap(listings);
const has = (compiler: string) => spawnSync(compiler, ["--version"]).status === 0;

/** Runs the compiler on every file, half the processor's threads at a time. */
async function compile<T>(items: T[], job: (item: T, dir: string, i: number) => [string, string[]]): Promise<string[]> {
  const dir = mkdtempSync(join(tmpdir(), "listings-"));
  const out: string[] = [];
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      const [compiler, args] = job(items[i], dir, i);
      out[i] = await new Promise((done) => execFile(compiler, args, (_, stdout, stderr) => done(stdout + stderr)));
    }
  };
  try {
    await Promise.all(Array.from({ length: Math.ceil(availableParallelism() / 2) }, worker));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  return out;
}

// Where common names live. Another header may bring one along (<iostream> brings
// std::string), so a name without its own header is only a suspect: g++ decides.
const HOME: [RegExp, string][] = [
  [/std::(cout|cerr|cin)\b/, "iostream"], [/std::(print|println)\b/, "print"], [/std::(vector)\b/, "vector"],
  [/std::(string|to_string|getline)\b/, "string"], [/std::(ifstream|ofstream)\b/, "fstream"], [/std::(o|i)?stringstream\b/, "sstream"],
  [/std::(unique_ptr|shared_ptr|make_unique|make_shared)\b/, "memory"], [/std::function\b/, "functional"], [/std::(map)\b/, "map"],
  [/std::(unordered_map)\b/, "unordered_map"], [/std::array\b/, "array"], [/std::optional\b/, "optional"],
  [/std::(sort|shuffle|min|max|clamp|find|find_if|reverse|fill|count_if|swap_ranges|min_element|max_element)\b/, "algorithm"],
  [/std::(accumulate|iota)\b/, "numeric"], [/std::(sqrt|sin|cos|exp|log|pow|abs|floor)\b/, "cmath"], [/std::(mt19937|uniform_\w+_distribution)\b/, "random"],
  [/std::(runtime_error|out_of_range|invalid_argument)\b/, "stdexcept"], [/std::numeric_limits\b/, "limits"], [/std::chrono\b/, "chrono"],
  [/\b(printf|FILE|fopen|puts|snprintf)\b/, "c?stdio(.h)?"], [/\b(malloc|free|calloc|realloc)\(/, "c?stdlib(.h)?"],
  [/\b(strlen|strcmp|memcpy|memset|strcpy)\(/, "c?string(.h)?"], [/\bu?int(8|16|32|64)_t\b/, "c?stdint(.h)?"],
];
const suspect = (code: string) => HOME.some(([name, header]) => name.test(code) && !new RegExp(`^#include <${header}>`, "m").test(code));

test("C and C++: every standard header a listing needs is in it", { skip: has("g++") ? false : "no g++ here" }, async () => {
  const pieces = all.filter((l) => /^(c|cpp)$/.test(l.lang) && /^#include </m.test(l.code) && !/^#include "/m.test(l.code))
    .filter((l, _, whole) => { assert.ok(whole.length > 100, "few listings found: did their format change?"); return suspect(l.code); });
  const out = await compile(pieces, (l, dir, i) => {
    const file = join(dir, `${i}.${l.lang}`);
    // Libraries are not here, and g++ stops at the first header it cannot find
    writeFileSync(file, l.code.replace(/^#include <\w+(\/.*|\.hpp)>.*$/gm, ""));
    return l.lang === "c" ? ["gcc", ["-std=c17", "-fsyntax-only", file]] : ["g++", ["-std=c++26", "-fsyntax-only", file]];
  });
  const missing = pieces.flatMap((l, i) => {
    const headers = new Set([...out[i].matchAll(/(?:defined in header|adding) .(?:#include )?<([\w.]+)>/g)].map((m) => m[1]));
    return headers.size ? [`${l.where} ${l.name}: ${[...headers].join(", ")}`] : [];
  });
  assert.deepEqual(missing, []);
});

test("GLSL: whole shaders have no error besides names declared elsewhere", { skip: has("glslangValidator") ? false : "no glslangValidator here" }, async () => {
  const shaders = all.filter((l) => l.lang === "glsl")
    .flatMap((l) => l.code.split(/(?=^#version )/m).map((code) => ({ ...l, code })))
    .filter((l) => /^#version /m.test(l.code) && /void main\s*\(/.test(l.code));
  assert.ok(shaders.length > 40, `only ${shaders.length} shaders found`);
  const out = await compile(shaders, (l, dir, i) => {
    const named = l.name.match(/\.(vert|frag|comp|geom|tesc|tese)\b/g) ?? [];
    const stage = /local_size_x/.test(l.code) ? "comp" : named.length === 1 ? named[0].slice(1) : /gl_Position/.test(l.code) ? "vert" : "frag";
    const file = join(dir, `${i}.${stage}`);
    writeFileSync(file, l.code);
    const vulkan = /tracks\/(vulkan|sdl3)\//.test(l.where) || /constant_id|push_constant/.test(l.code);
    return ["glslangValidator", [...(vulkan ? ["-V", "--target-env", "vulkan1.3", "-o", `${file}.spv`] : []), file]];
  });
  const ELSEWHERE = /undeclared identifier|no matching overloaded function|unexpected IDENTIFIER, expecting COMMA/;
  const wrong = shaders.flatMap((l, i) => {
    const first = out[i].split("\n").find((line) => line.startsWith("ERROR:"));
    return first && !ELSEWHERE.test(first) ? [`${l.where} ${l.name}: ${first.trim()}`] : [];
  });
  assert.deepEqual(wrong, []);
});
