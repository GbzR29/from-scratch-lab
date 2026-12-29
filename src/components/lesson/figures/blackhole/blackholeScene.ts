// ── Drawing the black hole ────────────────────────────────────────────────────
// Setup and one frame of blackholeShader.ts, shared by the lesson's laboratory
// (BlackHoleLabFigure), the home page (home/hero/stages/BlackHoleStage) and
// /explore/black-hole (components/explore/blackhole).

import { compileProgramAsync, type Vec3 } from "../../kit/gl/gl";
import { FULL_VS, drawFullscreen } from "../../kit/gl/glx";
import { lookBasis, type Look, type Size } from "../../kit/gl/GLView";
import { makeBlackbodyTexture } from "./blackbody";
import { blackholeFs } from "./blackholeShader";

export type BlackHoleParams = {
  bending: number; dist: number; disk: boolean; rIn: number; rOut: number; temp: number; density: number;
  doppler: boolean; grav: boolean; spin: number; exposure: number;
  /** The sky: 0 stars, 1 grid, 2 deep sky (stars, nebulae and galaxies; needs initBlackHole(gl, true)). */
  back: number;
  /** Brightness of the Milky Way in the starry sky; 1 if left out. */
  band?: number;
  view: number; step: number;
  /** The camera falls freely past this point instead of hovering at `dist` behind the look. */
  faller?: Vec3;
  /** Moves the picture on the screen, in half widths and half heights. */
  shift?: [number, number];
};
export const BLACKHOLE_DEFAULT: BlackHoleParams = {
  bending: 2, dist: 22, disk: true, rIn: 3, rOut: 12, temp: 5000, density: 0.75,
  doppler: true, grav: true, spin: 8, exposure: 0.7, back: 0, view: 0, step: 0.06,
};
export const BLACKHOLE_START: Look = { yaw: 0, pitch: -0.1, fov: 0.8 };

export type BlackHoleRes = { prog: WebGLProgram; vao: WebGLVertexArrayObject; bb: WebGLTexture };

/** `deep`: also builds the deep sky, for `back: 2`. */
export const initBlackHole = async (gl: WebGL2RenderingContext, deep = false): Promise<BlackHoleRes> => ({
  prog: await compileProgramAsync(gl, FULL_VS, blackholeFs(deep)), vao: gl.createVertexArray()!, bb: makeBlackbodyTexture(gl),
});

/** One frame; `clock` in seconds. */
export function drawBlackHole(gl: WebGL2RenderingContext, r: BlackHoleRes, size: Size, look: Look, p: BlackHoleParams, clock: number) {
  const { f, r: right, u } = lookBasis(look);
  // Orbit camera around the hole: it sits behind its own forward direction
  const eye = p.faller ?? [-f[0] * p.dist, -f[1] * p.dist, -f[2] * p.dist];
  gl.viewport(0, 0, size.w, size.h);
  gl.useProgram(r.prog);
  const loc = (n: string) => gl.getUniformLocation(r.prog, n);
  gl.uniform3fv(loc("uCamPos"), eye);
  gl.uniform1i(loc("uFall"), p.faller ? 1 : 0);
  gl.uniform2fv(loc("uShift"), p.shift ?? [0, 0]);
  gl.uniform3fv(loc("uCamF"), f);
  gl.uniform3fv(loc("uCamR"), right);
  gl.uniform3fv(loc("uCamU"), u);
  const tanHalf = Math.tan(look.fov / 2);
  gl.uniform1f(loc("uTanHalf"), tanHalf);
  gl.uniform1f(loc("uAspect"), size.aspect);
  gl.uniform1f(loc("uPix"), (2 * tanHalf) / size.h);
  // Simulated time in units of r_s/c: `spin` of them per second
  gl.uniform1f(loc("uTime"), clock * p.spin);
  gl.uniform1f(loc("uPeriod"), 30);
  gl.uniform1f(loc("uStepK"), p.step);
  gl.uniform1f(loc("uDiskIn"), p.rIn);
  gl.uniform1f(loc("uDiskOut"), p.rOut);
  gl.uniform1f(loc("uTemp"), p.temp);
  gl.uniform1f(loc("uDensity"), p.density);
  gl.uniform1f(loc("uExposure"), p.exposure);
  gl.uniform1f(loc("uBand"), p.band ?? 1);
  gl.uniform1i(loc("uBending"), p.bending);
  gl.uniform1i(loc("uDisk"), p.disk ? 1 : 0);
  gl.uniform1i(loc("uDoppler"), p.doppler ? 1 : 0);
  gl.uniform1i(loc("uGravShift"), p.grav ? 1 : 0);
  gl.uniform1i(loc("uBack"), p.back);
  gl.uniform1i(loc("uView"), p.view);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, r.bb);
  gl.uniform1i(loc("uBB"), 0);
  drawFullscreen(gl, r.vao);
}
