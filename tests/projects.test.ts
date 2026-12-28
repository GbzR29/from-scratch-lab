// ── Downloadable projects ─────────────────────────────────────────────────────
// The project a reader downloads must hold the code the lesson shows.

import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { inflateRawSync } from "node:zlib";
import { EXES, sha256, sourceHash } from "../scripts/build-exes.mjs";
import { projectFiles, zip } from "../scripts/pack-projects.mjs";
import { chapterFiles, codeBlock, read } from "./sources";

const chapters = "src/lib/tracks/opengl/chapters";

test("triangle project: same code as in the lessons", () => {
  const project = "projects/opengl-triangle";
  assert.equal(read(`${project}/src/main.cpp`), `${codeBlock(`${chapters}/triangle.tsx`, "src/main.cpp")}\n`);
  assert.equal(read(`${project}/CMakeLists.txt`), `${codeBlock(`${chapters}/setup.tsx`, "CMakeLists.txt")}\n`);
});

test("every project a lesson offers exists", () => {
  const offered = chapterFiles().flatMap((f) => [...read(f).matchAll(/<ProjectDownload name="([^"]+)"/g)].map((m) => m[1]));
  assert.ok(offered.length > 0);
  for (const name of offered) assert.ok(existsSync(`projects/${name}/CMakeLists.txt`), name);
});

test("every .exe a lesson offers was built from the project's current code", () => {
  const built = JSON.parse(read(EXES)) as Record<string, { source: string; exe: string }>;
  const offered = chapterFiles().flatMap((f) => [...read(f).matchAll(/<ProjectDownload name="([^"]+)" exe/g)].map((m) => m[1]));
  assert.ok(offered.length > 0);
  for (const name of offered) {
    assert.equal(built[name]?.source, sourceHash(name), `${name}: the code changed, run npm run exes`);
    assert.equal(built[name].exe, sha256(readFileSync(`public/downloads/${name}.exe`)), `${name}: not the file that was built`);
  }
});

test("zip: everything needed to build is inside, intact", () => {
  const files = projectFiles("opengl-triangle") as [string, Buffer][];
  const bytes = zip(files);
  const found = new Map<string, string>();
  let at = 0;
  while (bytes.readUInt32LE(at) === 0x04034b50) {
    const size = bytes.readUInt32LE(at + 18);
    const name = bytes.toString("utf8", at + 30, at + 30 + bytes.readUInt16LE(at + 26));
    const data = at + 30 + Buffer.byteLength(name);
    found.set(name, inflateRawSync(bytes.subarray(data, data + size)).toString("utf8"));
    at = data + size;
  }
  for (const path of ["CMakeLists.txt", "LICENSE", "README.md", "LEIA-ME.md", "src/main.cpp", "src/glad.c", "include/glad/glad.h", "include/KHR/khrplatform.h"]) {
    assert.ok(found.has(`opengl-triangle/${path}`), path);
  }
  assert.equal(found.get("opengl-triangle/src/main.cpp"), read("projects/opengl-triangle/src/main.cpp"));
  assert.ok([...found.values()].every((s) => !s.includes("\r")));
});
