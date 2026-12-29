// ── Downloadable projects ─────────────────────────────────────────────────────
// The project a reader downloads must hold the code the lesson shows.

import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { inflateRawSync } from "node:zlib";
import { slug } from "@/components/lesson/headingId";
import { EXES, sha256, sourceHash } from "../scripts/build-exes.mjs";
import { projectFiles, zip } from "../scripts/pack-projects.mjs";
import { openglAbout } from "@/lib/tracks/opengl/about";
import { chapterFiles, codeBlock, read, withHelpers } from "./sources";

const chapters = "src/lib/tracks/opengl/chapters";

test("triangle project: same code as in the lessons", () => {
  const project = "projects/opengl-triangle";
  assert.equal(read(`${project}/src/main.cpp`), `${codeBlock(`${chapters}/triangle.tsx`, "src/main.cpp")}\n`);
  assert.equal(read(`${project}/CMakeLists.txt`), `${codeBlock(`${chapters}/setup.tsx`, "CMakeLists.txt")}\n`);
});

// The later projects read an image, and their lessons shorten what did not change
// since an earlier one: the project has it in full.
for (const [name, chapter] of [["cube", "cube"], ["camera", "camera"], ["lighting", "lighting-basics/lighting-program"]]) {
  test(`${name} project: same code as in the lessons, with the helpers in full`, () => {
    const project = `projects/opengl-${name}`;
    const main = (file: string) => codeBlock(`${chapters}/${file}.tsx`, "src/main.cpp");
    assert.equal(read(`${project}/src/main.cpp`), `${withHelpers(main(chapter), main("camera"), main("cube"), main("triangle"), main("textures"))}\n`);
    assert.equal(read(`${project}/src/stb_image.cpp`), `${codeBlock(`${chapters}/textures.tsx`, "src/stb_image.cpp")}\n`);
    // The Textures lesson replaces the last lines of the CMake file, from add_executable on
    const cmake = codeBlock(`${chapters}/setup.tsx`, "CMakeLists.txt");
    const textures = codeBlock(`${chapters}/textures.tsx`, "CMakeLists.txt");
    assert.equal(read(`${project}/CMakeLists.txt`), `${cmake.slice(0, cmake.indexOf("add_executable"))}${textures}\n`);
  });
}

test("diffusion project: the listings of the lesson, joined, are the program", () => {
  const lesson = read("src/lib/tracks/genai/chapters/build-a-diffusion-model.tsx");
  const listings = [...lesson.matchAll(/filename=\{FILE\} t=\{t\}>\{r`([^`]*)`\}/g)].map((m) => m[1]);
  assert.equal(listings.length, 6);
  const lines = (s: string) => s.split("\n").filter(Boolean).join("\n");   // the lesson leaves out blank lines between listings
  assert.equal(lines(listings.join("\n")), lines(read("projects/diffusion-numpy/diffusion.py")));
});

test("GPT project: the listings of the lesson, joined, are the program", () => {
  const lesson = read("src/lib/tracks/genai/chapters/build-a-gpt.tsx");
  const listings = [...lesson.matchAll(/filename=\{FILE\} t=\{t\}>\{r`([^`]*)`\}/g)].map((m) => m[1]);
  assert.ok(listings.length >= 6, String(listings.length));
  const lines = (s: string) => s.split("\n").filter(Boolean).join("\n");
  assert.equal(lines(listings.join("\n")), lines(read("projects/gpt-numpy/gpt.py")));
});

test("every project a lesson offers exists", () => {
  const offered = chapterFiles().flatMap((f) => [...read(f).matchAll(/<ProjectDownload name="([^"]+)"/g)].map((m) => m[1]));
  assert.ok(offered.length > 0);
  for (const name of offered) assert.ok(["CMakeLists.txt", "diffusion.py", "gpt.py"].some((f) => existsSync(`projects/${name}/${f}`)), name);
});

test("the OpenGL page lists every project the lessons offer", () => {
  const offered = chapterFiles().flatMap((f) => [...read(f).matchAll(/<ProjectDownload name="opengl-([^"]+)"/g)].map((m) => m[1])).sort();
  for (const { links } of [openglAbout.en, openglAbout.pt]) {
    assert.deepEqual(links?.items.map((l) => l.href.match(/\/([\w-]+)#/)?.[1]).sort(), offered);
    assert.ok(links?.short.startsWith(`${offered.length} `), links?.short);
  }
  // the links end at this section, so each of those lessons must have it
  const titled = chapterFiles().filter((f) => read(f).includes('<ProjectDownload name="opengl-'));
  for (const f of titled) assert.ok(read(f).includes('"The whole project, ready to build")}</H3>'), f);
  assert.equal(slug("The whole project, ready to build"), "the-whole-project-ready-to-build");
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
  const image = projectFiles("opengl-cube").find(([path]) => path === "opengl-cube/assets/wall.jpg")?.[1] as Buffer;
  assert.deepEqual(image, readFileSync("projects/opengl-cube/assets/wall.jpg"));
  assert.ok([...found.values()].every((s) => !s.includes("\r")));
});
