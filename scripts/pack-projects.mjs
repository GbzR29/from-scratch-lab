// ── Downloadable projects ─────────────────────────────────────────────────────
// Packs every folder of projects/ into public/downloads/<folder>.zip, with the
// site's LICENSE inside. The zips are not committed: this runs before `dev` and
// `build`. Text goes in with LF line ends, images as they are, and the same files always give the
// same zip (fixed date, sorted names).

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { crc32, deflateRawSync } from "node:zlib";

const BINARY = /\.(jpg|png)$/;

/** The files of projects/<name>: [path inside the zip, bytes], sorted by path. */
export function projectFiles(name) {
  const root = join("projects", name);
  const inside = readdirSync(root, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile())
    .map((e) => join(e.parentPath, e.name))
    .map((path) => [path.slice(root.length + 1).replaceAll("\\", "/"), path]);
  // What a build or a run in place leaves behind must not end up in the download
  const kept = inside.filter(([path]) => !/^(build|__pycache__)\/|^(samples\.png|weights\.bin|gpt\.bin|sample\.txt|book-[\w-]+\.txt)$/.test(path));
  return [...kept, ["LICENSE", "LICENSE"]]
    .map(([path, file]) => [
      `${name}/${path}`,
      BINARY.test(path) ? readFileSync(file) : Buffer.from(readFileSync(file, "utf8").replaceAll("\r\n", "\n")),
    ])
    .sort(([a], [b]) => (a < b ? -1 : 1));
}

const DOS_DATE = ((2026 - 1980) << 9) | (1 << 5) | 1; // 2026-01-01
const UTF8 = 0x0800;
const DEFLATE = 8;

/** A zip archive with these [path, bytes] entries. */
export function zip(entries) {
  const parts = [];
  const directory = [];
  let offset = 0;
  for (const [path, bytes] of entries) {
    const name = Buffer.from(path);
    const packed = deflateRawSync(bytes, { level: 9 });
    // The fields that the local header and the central directory share
    const common = Buffer.alloc(26);
    common.writeUInt16LE(20, 0); // version needed: 2.0
    common.writeUInt16LE(UTF8, 2);
    common.writeUInt16LE(DEFLATE, 4);
    common.writeUInt16LE(DOS_DATE, 8);
    common.writeUInt32LE(crc32(bytes), 10);
    common.writeUInt32LE(packed.length, 14);
    common.writeUInt32LE(bytes.length, 18);
    common.writeUInt16LE(name.length, 22);

    parts.push(Buffer.from("PK\x03\x04"), common, name, packed);

    const tail = Buffer.alloc(14); // comment, disk and attributes: all 0
    tail.writeUInt32LE(offset, 10);
    directory.push(Buffer.from("PK\x01\x02\x14\x00", "latin1"), common, tail, name);
    offset += 4 + common.length + name.length + packed.length;
  }
  const central = Buffer.concat(directory);
  const end = Buffer.alloc(22);
  end.write("PK\x05\x06", "latin1");
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(central.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, central, end]);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href && existsSync("projects")) {
  const out = join("public", "downloads");
  mkdirSync(out, { recursive: true });
  for (const { name } of readdirSync("projects", { withFileTypes: true }).filter((e) => e.isDirectory())) {
    const bytes = zip(projectFiles(name));
    writeFileSync(join(out, `${name}.zip`), bytes);
    console.log(`${name}.zip: ${Math.round(bytes.length / 1024)} KB`);
  }
}
