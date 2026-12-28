// ── Windows programs of the downloadable projects ─────────────────────────────
// `npm run exes`: builds each project of projects/ with Visual Studio into one
// 64-bit .exe with nothing to install (static runtime, no console window) and
// writes it to public/downloads/<name>.exe. The deploy cannot build for Windows,
// so the .exe files ARE committed. src/lib/generated/project-exes.json keeps the
// fingerprint of the code each one was built from: a test compares it, so after
// changing a project, run this again.

import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import { projectFiles } from "./pack-projects.mjs";

export const EXES = "src/lib/generated/project-exes.json";

export const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");

/** Fingerprint of everything that is compiled (not the README or the licence). */
export function sourceHash(name) {
  const compiled = projectFiles(name).filter(([path]) => /CMakeLists\.txt$|\.(c|cpp|h|hpp)$/.test(path));
  return sha256(compiled.map(([path, bytes]) => `${path} ${sha256(bytes)}`).join("\n"));
}

function build(name) {
  const dir = mkdtempSync(join(tmpdir(), "project-exe-"));
  const cmake = (...args) => execFileSync("cmake", args, { stdio: ["ignore", "ignore", "inherit"] });
  try {
    cmake(
      "-S", join("projects", name), "-B", dir, "-A", "x64", "-Wno-deprecated",
      "-DCMAKE_POLICY_DEFAULT_CMP0091=NEW", "-DCMAKE_MSVC_RUNTIME_LIBRARY=MultiThreaded",
      "-DCMAKE_EXE_LINKER_FLAGS=/SUBSYSTEM:WINDOWS /ENTRY:mainCRTStartup /Brepro",
    );
    cmake("--build", dir, "--config", "Release", "--target", "app", "--parallel");
    const out = join("public", "downloads", `${name}.exe`);
    copyFileSync(join(dir, "Release", "app.exe"), out);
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
