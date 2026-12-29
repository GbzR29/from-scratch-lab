// ── Drawing the path tracer ───────────────────────────────────────────────────
// Setup and one frame of samples, shared by the lesson's figure (PathTracerFigure)
// and the home page (home/hero/stages/PathStage). Shaders: pathShader.ts.

import { compileProgramAsync, forwardFrom, norm, cross, type Vec3 } from "../../kit/gl/gl";
import { FULL_VS, drawFullscreen, makeColorTarget, deleteColorTarget, type ColorTarget } from "../../kit/gl/glx";
import type { Look, Size } from "../../kit/gl/GLView";
import { PATH_TRACE_FS, PATH_DISPLAY_FS, type PathParams } from "./pathShader";

export type PathRes = {
  trace: WebGLProgram; show: WebGLProgram; vao: WebGLVertexArrayObject;
  acc: [ColorTarget | null, ColorTarget | null]; ping: number; frames: number; key: string; float: boolean;
};
export const MAX_FRAMES = 4000;

export async function initPath(gl: WebGL2RenderingContext): Promise<PathRes> {
  const [trace, show] = await Promise.all([compileProgramAsync(gl, FULL_VS, PATH_TRACE_FS), compileProgramAsync(gl, FULL_VS, PATH_DISPLAY_FS)]);
  return {
    trace, show,
    vao: gl.createVertexArray()!, acc: [null, null], ping: 0, frames: 0, key: "", float: !!gl.getExtension("EXT_color_buffer_float"),
  };
}

/** Adds one frame of samples to the average and shows it; `r.frames` counts them. */
export function drawPath(gl: WebGL2RenderingContext, r: PathRes, size: Size, look: Look, p: PathParams) {
  // (Re)create the two accumulation targets at canvas size
  if (!r.acc[0] || r.acc[0].w !== size.w || r.acc[0].h !== size.h) {
    deleteColorTarget(gl, r.acc[0]); deleteColorTarget(gl, r.acc[1]);
    r.acc = [0, 1].map(() => makeColorTarget(gl, size.w, size.h, { float: true, depth: false, linear: false })) as [ColorTarget, ColorTarget];
    r.frames = 0;
  }
  // Anything that changes the picture restarts the average
  const key = JSON.stringify([look, p.bounces, p.sampling, p.nee, p.roulette, p.matA, p.matB, p.rough, p.lightSize, size.w, size.h]);
  if (key !== r.key) { r.key = key; r.frames = 0; }

  const f = forwardFrom(look.yaw, look.pitch), dist = 7.6;
  const right = norm(cross(f, [0, 1, 0])), up = cross(right, f);
  const cam: Vec3 = [-f[0] * dist, -f[1] * dist, -f[2] * dist];

  if (r.frames < MAX_FRAMES) {
    const src = r.acc[r.ping]!, dst = r.acc[1 - r.ping]!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fbo);
    gl.viewport(0, 0, size.w, size.h);
    gl.useProgram(r.trace);
    const u = (n: string) => gl.getUniformLocation(r.trace, n);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, src.tex[0]); gl.uniform1i(u("uPrev"), 0);
    gl.uniform1f(u("uFrame"), r.frames);
    gl.uniform2f(u("uRes"), size.w, size.h);
    gl.uniform3fv(u("uCamPos"), cam); gl.uniform3fv(u("uCamF"), f); gl.uniform3fv(u("uCamR"), right); gl.uniform3fv(u("uCamU"), up);
    gl.uniform1f(u("uTanHalf"), Math.tan(look.fov / 2)); gl.uniform1f(u("uAspect"), size.aspect);
    gl.uniform1f(u("uRough"), p.rough); gl.uniform1f(u("uLightSize"), p.lightSize);
    gl.uniform1i(u("uBounces"), p.bounces); gl.uniform1i(u("uSpp"), p.spp); gl.uniform1i(u("uSampling"), p.sampling);
    gl.uniform1i(u("uMatA"), p.matA); gl.uniform1i(u("uMatB"), p.matB);
    gl.uniform1i(u("uNee"), +p.nee); gl.uniform1i(u("uRoulette"), +p.roulette);
    drawFullscreen(gl, r.vao);
    r.ping = 1 - r.ping;
    r.frames++;
  }
  // Show the average
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, size.w, size.h);
  gl.useProgram(r.show);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, r.acc[r.ping]!.tex[0]);
  gl.uniform1i(gl.getUniformLocation(r.show, "uAcc"), 0);
  gl.uniform1f(gl.getUniformLocation(r.show, "uExposure"), p.exposure);
  drawFullscreen(gl, r.vao);
}
