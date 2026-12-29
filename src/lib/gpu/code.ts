// ── The code of each stage ───────────────────────────────────────────────────
// Written from the current settings, so that what is printed is what pipeline.ts
// computes. ‹…› marks the values the reader controls. tests/gpu.test.ts compiles the GLSL.

import { FIELDS, FLAT, heightOf, type FragmentKind, type Scene } from "./pipeline";
import { readFloat } from "./vertexFetch";

const mark = (x: string | number) => `‹${x}›`;
/** Without the marks: what a compiler reads. */
export const plain = (code: string) => code.replace(/[‹›]/g, "");

/** A C++ float literal. */
export function literal(x: number) {
  if (Number.isNaN(x)) return "NAN";
  if (!Number.isFinite(x)) return x < 0 ? "-INFINITY" : "INFINITY";
  const big = Math.abs(x) >= 1e5 || (x !== 0 && Math.abs(x) < 0.005);
  const s = big ? x.toExponential(2).replace("e+", "e") : String(Number(x.toFixed(2)));
  return `${/[.e]/.test(s) ? s : `${s}.0`}f`;
}

export function bufferCode(s: Scene) {
  const rows = [0, 1, 2].map((v) => `    ${FIELDS.map((_, k) => mark(literal(readFloat(s.bytes, (v * 6 + k) * 4)))).join(", ")},`);
  return `float vertices[] = {\n${rows.join("\n")}\n};\nglBufferData(GL_ARRAY_BUFFER, sizeof(vertices),\n             vertices, GL_STATIC_DRAW);`;
}

export function layoutCode({ pos, col }: Scene) {
  const one = (loc: number, a: Scene["pos"]) =>
    `glVertexAttribPointer(${loc}, ${a.size}, GL_FLOAT, GL_FALSE,\n                      ${mark(a.stride)}, (void*)${mark(a.offset)});\nglEnableVertexAttribArray(${loc});`;
  return `${one(0, pos)}\n${one(1, col)}`;
}

export const VERTEX_GLSL = `#version 460 core
layout (location = 0) in vec3 aPos;
layout (location = 1) in vec3 aColor;
uniform float uTurn, uScale, uMove, uTilt;
out vec3 vColor;

void main() {
    vec2 p = uScale * aPos.xy;
    float c = cos(uTurn), s = sin(uTurn);
    p = vec2(c * p.x - s * p.y + uMove,
             s * p.x + c * p.y);
    float z = aPos.z + p.x * sin(uTilt);
    gl_Position = vec4(p.x * cos(uTilt), p.y, z,
                       1.0 + 0.5 * z);
    vColor = aColor;
}`;

export const clipCode = () => `// Fixed: the GPU keeps what satisfies
//   -w <= x <= w,  -w <= y <= w,  -w <= z <= w
// and then divides:
//   NDC = (x / w, y / w, z / w)`;

export const rasterCode = (width: number) =>
  `glViewport(0, 0, ${mark(width)}, ${mark(heightOf(width))});\nglDrawArrays(GL_TRIANGLES, 0, 3);`;

const vec = (c: readonly number[]) => c.map((x) => (Number.isInteger(x) ? `${x}.0` : String(x))).join(", ");
const BODY: Record<FragmentKind, string> = {
  blend: "    FragColor = vec4(vColor, 1.0);",
  flat: `    FragColor = vec4(${vec(FLAT)}, 1.0);`,
  stripes: "    float y = gl_FragCoord.y / 4.0;\n    float light = mix(0.35, 1.0, step(0.5, fract(y)));\n    FragColor = vec4(vColor * light, 1.0);",
  depth: "    FragColor = vec4(vec3(gl_FragCoord.z), 1.0);",
};
export const fragmentGlsl = (kind: FragmentKind) => `#version 460 core
in vec3 vColor;
out vec4 FragColor;

void main() {
${BODY[kind].split("\n").map((l) => `    ${mark(l.trim())}`).join("\n")}
}`;

export const framebufferCode = (s: Scene) => s.depthTest
  ? `${mark("glEnable")}(GL_DEPTH_TEST);\nglDepthFunc(GL_LESS);   // nearer wins\n// ... draw ...\nglfwSwapBuffers(window);`
  : `${mark("glDisable")}(GL_DEPTH_TEST);  // last drawn wins\n// ... draw ...\nglfwSwapBuffers(window);`;
