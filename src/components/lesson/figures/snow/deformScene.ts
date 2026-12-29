// ── Drawing the deformable snow ───────────────────────────────────────────────
// The walker (boots or a rolling snowball), the stamp pass and the scene, shared
// by the lesson's figure (DeformSnowFigure) and the home page
// (home/hero/stages/SnowStage). Shaders: deformShader.ts.

import { compileProgramAsync, mat4, norm, cross, sub, type Mat4, type Vec3 } from "../../kit/gl/gl";
import { FULL_VS, drawFullscreen, makeColorTarget, uploadMesh, spherePNUT, type ColorTarget, type Mesh } from "../../kit/gl/glx";
import type { Look, Size } from "../../kit/gl/GLView";
import { STAMP_FS, SNOW_VS, SNOW_FS, BALL_VS, BALL_FS, MAP_FS, SKY_FS } from "./deformShader";

const HORIZON: Vec3 = [0.8, 0.86, 0.93];   // display colour where sky and haze meet

export type SnowMode = "boots" | "ball";
export type SnowView = "snow" | "mesh";
export const SNOW_LOOK: Look = { yaw: 0, pitch: 0, fov: 0.9 };
const HALF = 3;              // the patch is 2·HALF metres wide
const MAP = 512;
const GRID = 255;            // segments per side of the displaced mesh
const STRIDE = 0.62;         // distance between two footprints (one step), m
const BALL_R = 0.3;

type Walker = { x: number; z: number; dx: number; dz: number; s: number; sinceStep: number; left: boolean; rot: Mat4; fresh: boolean };
export type SnowRes = {
  stamp: WebGLProgram; snow: WebGLProgram; ball: WebGLProgram; map: WebGLProgram; sky: WebGLProgram;
  vao: WebGLVertexArrayObject; grid: { vao: WebGLVertexArrayObject; count: number }; field: { vao: WebGLVertexArrayObject; count: number };
  sphere: Mesh; targets: ColorTarget[]; cur: number; last: number; walker: Walker; reset: boolean;
};

/** A square grid of (x, z) in −1…1, as indexed triangles. */
function gridMesh(gl: WebGL2RenderingContext, n: number) {
  const pos = new Float32Array((n + 1) * (n + 1) * 2);
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    const k = (j * (n + 1) + i) * 2;
    pos[k] = (i / n) * 2 - 1; pos[k + 1] = (j / n) * 2 - 1;
  }
  const idx = new Uint32Array(n * n * 6);
  let o = 0;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1;
    idx.set([a, c, b, b, c, d], o); o += 6;
  }
  const vao = gl.createVertexArray()!;
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, pos, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  return { vao, count: idx.length };
}

/** Rotation by `a` radians about the unit axis `k` (Rodrigues), as a column-major mat4. */
function axisAngle(k: Vec3, a: number): Mat4 {
  const c = Math.cos(a), s = Math.sin(a), t = 1 - c, [x, y, z] = k;
  const m = mat4.identity();
  m[0] = t * x * x + c;     m[4] = t * x * y - s * z; m[8] = t * x * z + s * y;
  m[1] = t * x * y + s * z; m[5] = t * y * y + c;     m[9] = t * y * z - s * x;
  m[2] = t * x * z - s * y; m[6] = t * y * z + s * x; m[10] = t * z * z + c;
  return m;
}

/** The figure-of-eight the walker follows when nobody steers. */
const pathAt = (s: number) => ({ x: 1.5 * Math.sin(s), z: 0.1 + 1.2 * Math.sin(s) * Math.cos(s) });

/** What the reader can change. */
export type SnowParams = {
  view: SnowView; mode: SnowMode;
  /** Depth of fresh snow, m; how far things sink, as a fraction of it; the rim's height; refill per second; sun height, degrees. */
  depth: number; sink: number; berm: number; refill: number; sunDeg: number;
  shadows: boolean; above: boolean; inset: boolean; playing: boolean;
};
export const SNOW_DEFAULT: SnowParams = {
  view: "snow", mode: "boots", depth: 0.15, sink: 0.75, berm: 0.15, refill: 0.03, sunDeg: 16, shadows: true, above: false, inset: true, playing: true,
};

export async function initSnow(gl: WebGL2RenderingContext): Promise<SnowRes> {
  const [stamp, snow, ball, map, sky] = await Promise.all([
    compileProgramAsync(gl, FULL_VS, STAMP_FS), compileProgramAsync(gl, SNOW_VS, SNOW_FS),
    compileProgramAsync(gl, BALL_VS, BALL_FS), compileProgramAsync(gl, FULL_VS, MAP_FS),
    compileProgramAsync(gl, FULL_VS, SKY_FS),
  ]);
  const targets = [0, 1].map(() => makeColorTarget(gl, MAP, MAP, { float: true, depth: false, linear: true }));
  return {
    stamp, snow, ball, map, sky, vao: gl.createVertexArray()!, grid: gridMesh(gl, GRID), field: gridMesh(gl, 8),
    sphere: uploadMesh(gl, spherePNUT(24, 36)), targets, cur: 0, last: 0, reset: true,
    walker: { x: 0, z: 0.2, dx: 1, dz: 0, s: 0, sinceStep: STRIDE, left: false, rot: mat4.identity(), fresh: true },
  };
}

// Camera
const camera = (above: boolean) => above
  ? { eye: [0, 7.2, 0.6] as Vec3, at: [0, 0, 0] as Vec3 }
  : { eye: [0, 1.2, 2.3] as Vec3, at: [0, 0.12, -0.4] as Vec3 };

/** Where a point on screen (NDC) meets the snow's top, y = 0. */
const pick = (ndc: { x: number; y: number }, aspect: number, above: boolean) => {
  const { eye, at } = camera(above);
  const f = norm(sub(at, eye)), rt = norm(cross(f, [0, 1, 0])), up = cross(rt, f);
  const th = Math.tan(SNOW_LOOK.fov / 2);
  const d = norm([0, 1, 2].map(i => f[i] + ndc.x * th * aspect * rt[i] + ndc.y * th * up[i]) as Vec3);
  if (d[1] > -1e-3) return null;
  const k = -eye[1] / d[1];
  return { x: eye[0] + d[0] * k, z: eye[2] + d[2] * k };
};

// ── One step of the walker: move, and say what touches the snow ──
const step = (r: SnowRes, dt: number, aspect: number, { mode, above }: SnowParams, hover: { x: number; y: number } | null) => {
  const w = r.walker, speed = mode === "ball" ? 1.0 : 1.15;
  let target = hover ? pick(hover, aspect, above) : null;
  if (target) target = { x: Math.max(-HALF + 0.4, Math.min(HALF - 0.4, target.x)), z: Math.max(-HALF + 0.4, Math.min(HALF - 0.4, target.z)) };
  if (!target) {
    let p = pathAt(w.s);
    while (Math.hypot(p.x - w.x, p.z - w.z) < 0.35) { w.s += 0.05; p = pathAt(w.s); }
    target = p;
  }
  const ex = target.x - w.x, ez = target.z - w.z, dist = Math.hypot(ex, ez);
  const moved = Math.min(dist > 0.06 ? speed * dt : 0, dist);
  if (moved > 0) {
    // Turn smoothly towards the target, then walk along the heading
    const k = Math.min(1, dt * 6);
    w.dx += (ex / dist - w.dx) * k; w.dz += (ez / dist - w.dz) * k;
    const l = Math.hypot(w.dx, w.dz); w.dx /= l; w.dz /= l;
    w.x += w.dx * moved; w.z += w.dz * moved;
  }
  const stamps: number[] = [];
  if (mode === "boots") {
    w.sinceStep += moved;
    if (w.sinceStep >= STRIDE || w.fresh) {
      w.sinceStep = 0; w.left = !w.left;
      const side = w.left ? 0.09 : -0.09;                  // feet sit either side of the walking line
      stamps.push(w.x - w.dz * side, w.z + w.dx * side, Math.atan2(w.dz, w.dx), 1);
    }
  } else {
    // Roll: the ball turns about the axis up × direction, by distance / radius
    if (moved > 0) w.rot = mat4.multiply(axisAngle(norm([w.dz, 0, -w.dx]), moved / BALL_R), w.rot);
    stamps.push(w.x, w.z, 0, 3);
  }
  w.fresh = false;
  return stamps;
};

/** Height of the ball's centre: it sinks as far as a boot would. */
const ballHeight = ({ sink, depth }: SnowParams) => BALL_R - sink * depth;

/** Moves the walker by `dt` seconds and presses it into the height map, which it returns. Reads one texture, writes the other. */
export function stampSnow(gl: WebGL2RenderingContext, r: SnowRes, dt: number, aspect: number, params: SnowParams, hover: { x: number; y: number } | null) {
  const { depth, sink, berm, refill, playing } = params;
  const stamps = playing ? step(r, dt, aspect, params, hover) : [];
  const src = r.targets[r.cur], dst = r.targets[1 - r.cur];
  gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fbo);
  gl.viewport(0, 0, MAP, MAP);
  gl.disable(gl.DEPTH_TEST);
  const p = r.stamp, u = (n: string) => gl.getUniformLocation(p, n);
  gl.useProgram(p);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, src.tex[0]);
  gl.uniform1i(u("uPrev"), 0);
  gl.uniform1f(u("uHalf"), HALF);
  gl.uniform1f(u("uDepth"), depth);
  gl.uniform4fv(u("uStamp"), new Float32Array([...stamps, ...new Array(16 - stamps.length).fill(0)]));
  gl.uniform1i(u("uCount"), stamps.length / 4);
  gl.uniform1f(u("uSink"), sink);
  gl.uniform1f(u("uBallR"), BALL_R);
  gl.uniform1f(u("uBallY"), ballHeight(params));
  gl.uniform1f(u("uBerm"), berm);
  gl.uniform1f(u("uRefill"), 1 - Math.exp(-refill * dt));
  gl.uniform1i(u("uReset"), r.reset ? 1 : 0);
  drawFullscreen(gl, r.vao);
  r.reset = false;
  r.cur = 1 - r.cur;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return dst.tex[0];
}

/** One frame. `time` in seconds; `hover`, where the pointer is (NDC), or null to let the walker go its own way. */
export function drawSnow(gl: WebGL2RenderingContext, r: SnowRes, size: Size, params: SnowParams, time: number, hover: { x: number; y: number } | null) {
  const { view, mode, depth, sunDeg, shadows, above, inset } = params;
  const dt = Math.max(0, Math.min(0.05, time - r.last));
  r.last = time;
  const mapTex = stampSnow(gl, r, dt, size.aspect, params, hover);
  const ballY = ballHeight(params);

  // ── The scene ──
  gl.viewport(0, 0, size.w, size.h);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  const { eye, at } = camera(above);
  const vp = mat4.multiply(mat4.perspective(SNOW_LOOK.fov, size.aspect, 0.05, 200), mat4.lookAt(eye, at, [0, 1, 0]));
  const a = (sunDeg * Math.PI) / 180, az = 2.2;
  const sun: Vec3 = [Math.cos(a) * Math.cos(az), Math.sin(a), -Math.cos(a) * Math.sin(az)];
  const w = r.walker;
  const ballOn = mode === "ball";

  // the sky, as a fullscreen pass behind everything
  const cf = norm(sub(at, eye)), cr = norm(cross(cf, [0, 1, 0])), cu = cross(cr, cf);
  let p = r.sky, u = (n: string) => gl.getUniformLocation(p, n);
  gl.useProgram(p);
  gl.uniform3fv(u("uCamF"), cf); gl.uniform3fv(u("uCamR"), cr); gl.uniform3fv(u("uCamU"), cu);
  gl.uniform3fv(u("uSun"), sun);
  gl.uniform3fv(u("uHorizon"), HORIZON);
  gl.uniform1f(u("uTanHalf"), Math.tan(SNOW_LOOK.fov / 2));
  gl.uniform1f(u("uAspect"), size.aspect);
  drawFullscreen(gl, r.vao);
  gl.enable(gl.DEPTH_TEST);

  p = r.snow; u = (n: string) => gl.getUniformLocation(p, n);
  gl.useProgram(p);
  gl.bindTexture(gl.TEXTURE_2D, mapTex);
  gl.uniform1i(u("uMap"), 0);
  gl.uniformMatrix4fv(u("uVP"), false, vp);
  gl.uniform1f(u("uHalf"), HALF);
  gl.uniform1f(u("uDepth"), depth);
  gl.uniform3fv(u("uSun"), sun);
  gl.uniform3fv(u("uCam"), eye);
  gl.uniform1f(u("uTexel"), 1 / MAP);
  gl.uniform4f(u("uBall"), w.x, ballY, w.z, ballOn ? BALL_R : 0);
  gl.uniform1i(u("uView"), view === "mesh" ? 1 : 0);
  gl.uniform1i(u("uShadows"), shadows ? 1 : 0);
  gl.uniform3fv(u("uHorizon"), HORIZON);
  // the patch, displaced
  gl.uniform1i(u("uFlat"), 0);
  gl.uniform1f(u("uScale"), HALF);
  gl.bindVertexArray(r.grid.vao);
  gl.drawElements(gl.TRIANGLES, r.grid.count, gl.UNSIGNED_INT, 0);
  // the untouched field around it
  gl.uniform1i(u("uFlat"), 1);
  gl.uniform1f(u("uScale"), 60);
  gl.bindVertexArray(r.field.vao);
  gl.drawElements(gl.TRIANGLES, r.field.count, gl.UNSIGNED_INT, 0);

  if (ballOn) {
    p = r.ball; u = (n: string) => gl.getUniformLocation(p, n);
    gl.useProgram(p);
    const s = mat4.scale(2 * BALL_R);
    const model = mat4.multiply(mat4.translation(w.x, ballY, w.z), mat4.multiply(w.rot, s));
    gl.uniformMatrix4fv(u("uVP"), false, vp);
    gl.uniformMatrix4fv(u("uModel"), false, model);
    gl.uniform3fv(u("uSun"), sun);
    gl.uniform3fv(u("uCam"), eye);
    gl.uniform3fv(u("uHorizon"), HORIZON);
    gl.bindVertexArray(r.sphere.vao);
    gl.drawArrays(gl.TRIANGLES, 0, r.sphere.count);
  }

  // ── The texture, in the bottom-left corner ──
  if (inset) {
    gl.disable(gl.DEPTH_TEST);
    const side = Math.round(size.h * 0.34), pad = Math.round(size.h * 0.03);
    gl.viewport(pad, pad, side, side);
    p = r.map; u = (n: string) => gl.getUniformLocation(p, n);
    gl.useProgram(p);
    gl.bindTexture(gl.TEXTURE_2D, mapTex);
    gl.uniform1i(u("uMap"), 0);
    gl.uniform2f(u("uWalker"), w.x / (2 * HALF) + 0.5, w.z / (2 * HALF) + 0.5);
    drawFullscreen(gl, r.vao);
  }
}
