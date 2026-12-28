// ── Windows programs of the downloadable projects ─────────────────────────────
// `npm run exes`: builds each project of projects/ with Visual Studio into one
// 64-bit .exe with nothing to install (static runtime, no console window) and
// writes it to public/downloads/<name>.exe. Images of assets/ go inside the .exe:
// main.cpp stays as it is, only stbi_load finds them in memory. The deploy cannot build for Windows,
// so the .exe files ARE committed. src/lib/generated/project-exes.json keeps the
// fingerprint of the code each one was built from: a test compares it, so after
// changing a project, run this again.

import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import { projectFiles } from "./pack-projects.mjs";

export const EXES = "src/lib/generated/project-exes.json";

export const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

/** Fingerprint of everything that is compiled (not the README or the licence). */
export function sourceHash(name) {
  const compiled = projectFiles(name).filter(([path]) => /CMakeLists\.txt$|\.(c|cpp|h|hpp|jpg|png)$/.test(path));
  return sha256(compiled.map(([path, bytes]) => `${path} ${sha256(bytes)}`).join("\n"));
}

/** src/stb_image.cpp for the .exe: stbi_load looks the path up among the embedded files. */
function embeddedLoader(assets) {
  const arrays = assets.map(([, bytes], i) => `static const unsigned char file${i}[] = {${bytes.join(",")}};`);
  const lookups = assets.map(([path], i) => `    if (!std::strcmp(path, "${path}")) return stbi_load_from_memory(file${i}, sizeof file${i}, w, h, channels, wanted);`);
  return `#include <cstring>
#define STBI_NO_STDIO
#define STB_IMAGE_IMPLEMENTATION
#include "stb_image.h"
${arrays.join("\n")}
extern "C" stbi_uc* stbi_load(const char* path, int* w, int* h, int* channels, int wanted) {
${lookups.join("\n")}
    return nullptr;
}
`;
}

/** Copies the project to a folder, ready to be built into a single file. */
function copyProject(name, to) {
  const files = projectFiles(name).map(([path, bytes]) => [path.slice(name.length + 1), bytes]);
  for (const [path, bytes] of files) {
    mkdirSync(dirname(join(to, path)), { recursive: true });
    writeFileSync(join(to, path), bytes);
  }
  const assets = files.filter(([path]) => path.startsWith("assets/"));
  if (assets.length === 0) return;
  if (!existsSync(join(to, "src/stb_image.cpp"))) throw new Error(`${name}: assets/ without src/stb_image.cpp`);
  writeFileSync(join(to, "src/stb_image.cpp"), embeddedLoader(assets));
  // No absolute path of this computer inside the .exe
  const cmake = readFileSync(join(to, "CMakeLists.txt"), "utf8");
  writeFileSync(join(to, "CMakeLists.txt"), cmake.replace("${CMAKE_SOURCE_DIR}/assets/", "assets/"));
}

function build(name) {
  const dir = mkdtempSync(join(tmpdir(), "project-exe-"));
  const cmake = (...args) => execFileSync("cmake", args, { stdio: ["ignore", "ignore", "inherit"] });
  try {
    copyProject(name, join(dir, "project"));
    cmake(
      "-S", join(dir, "project"), "-B", join(dir, "build"), "-A", "x64", "-Wno-deprecated",
      "-DCMAKE_POLICY_DEFAULT_CMP0091=NEW", "-DCMAKE_MSVC_RUNTIME_LIBRARY=MultiThreaded",
      "-DCMAKE_EXE_LINKER_FLAGS=/SUBSYSTEM:WINDOWS /ENTRY:mainCRTStartup /Brepro",
    );
    cmake("--build", join(dir, "build"), "--config", "Release", "--target", "app", "--parallel");
    const out = join("public", "downloads", `${name}.exe`);
    copyFileSync(join(dir, "build", "Release", "app.exe"), out);
    const bytes = readFileSync(out);
    console.log(`${name}.exe: ${Math.round(bytes.length / 1024)} KB`);
    return { source: sourceHash(name), exe: sha256(bytes) };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  mkdirSync(join("public", "downloads"), { recursive: true });
  const names = readdirSync("projects", { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
  writeFileSync(EXES, `${JSON.stringify(Object.fromEntries(names.map((n) => [n, build(n)])), null, 2)}\n`);
}
