// ── Vertex fetch ─────────────────────────────────────────────────────────────
// Bytes in, attributes out: what glVertexAttribPointer describes and the GPU does
// before each run of the vertex shader. Floats are 32-bit, little-endian.

/** One glVertexAttribPointer call. Stride 0 means tightly packed. */
export interface Attr { size: number; stride: number; offset: number }
export interface Fetched {
  /** Four components: the ones the attribute does not supply are 0, 0, 1 for y, z, w. */
  v: number[];
  /** A read went past the end of the buffer: undefined behaviour in OpenGL, zeros here. */
  oob: boolean;
  /** First byte read. */
  start: number;
  /** Bytes between vertices, after stride 0 is resolved. */
  stride: number;
}

export function toBytes(floats: readonly number[]) {
  const bytes = new Uint8Array(floats.length * 4), view = new DataView(bytes.buffer);
  floats.forEach((f, k) => view.setFloat32(k * 4, f, true));
  return bytes;
}

const viewOf = (b: Uint8Array) => new DataView(b.buffer, b.byteOffset, b.byteLength);
export const readFloat = (bytes: Uint8Array, at: number) => viewOf(bytes).getFloat32(at, true);

/** A copy of the bytes with the float at byte `at` replaced; past the end nothing is written. */
export function withFloat(bytes: Uint8Array, at: number, value: number) {
  const next = bytes.slice();
  if (at >= 0 && at + 4 <= next.length) viewOf(next).setFloat32(at, value, true);
  return next;
}
/** A copy with one bit flipped. Bit 7 is the highest of its byte. */
export function withBit(bytes: Uint8Array, at: number, bit: number) {
  const next = bytes.slice();
  next[at] ^= 1 << bit;
  return next;
}

/** What attribute `a` delivers to vertex `i`. */
export function fetchAttr(bytes: Uint8Array, a: Attr, i: number): Fetched {
  const stride = a.stride || a.size * 4, start = a.offset + i * stride, v = [0, 0, 0, 1];
  let oob = false;
  for (let k = 0; k < a.size; k++) {
    const at = start + 4 * k;
    if (at + 4 > bytes.length) { oob = true; v[k] = 0; } else v[k] = readFloat(bytes, at);
  }
  return { v, oob, start, stride };
}
