// ── Drawing the FFT ocean ─────────────────────────────────────────────────────
// Setup and one frame, shared by the lesson's laboratory (OceanLabFigure) and the
// home page (home/hero/stages/OceanStage). Shaders: oceanShader.ts; waves: fft.ts.

import { compileProgramAsync } from "../../kit/gl/gl";
import { FULL_VS, drawFullscreen } from "../../kit/gl/glx";
import type { Look, Size } from "../../kit/gl/GLView";
import type { SkyParams } from "../sky/proceduralSky";
import type { WaterParams } from "../water/waterParams";
import { applyUniforms } from "../water/waterCommon";
import { ringGrid, drawGrid, deleteGrid, type WaterGrid } from "../water/waterGrid";
import { PROBE_FS, makeSkyProbe, renderSkyProbe, bindSkyProbe, type SkyProbe } from "../water/skyProbe";
import { CASCADES, initialSpectrum, seaStats, type SeaState } from "./spectrum";
import { makeOcean, uploadSpectrum, stepOcean, currentFoam, type Ocean } from "./fft";
import { OCEAN_VS, OCEAN_FS, OCEAN_SKY_FS, oceanUniforms } from "./oceanShader";

export type Foam = { bias: number; gain: number; life: number; amount: number; scale: number };
export type OceanParams = { sea: SeaState; chop: number; foam: Foam; water: WaterParams };

export type OceanRes = {
  water: WebGLProgram; sky: WebGLProgram; probeProg: WebGLProgram; probe: SkyProbe; ocean: Ocean;
  vao: WebGLVertexArrayObject; grid: WaterGrid; seaKey: string; last: number;
};
const SEED = 7;

export async function initOcean(gl: WebGL2RenderingContext, camHeight: number, time: number): Promise<OceanRes> {
  const [water, sky, probeProg] = await Promise.all([
    compileProgramAsync(gl, OCEAN_VS, OCEAN_FS), compileProgramAsync(gl, FULL_VS, OCEAN_SKY_FS), compileProgramAsync(gl, FULL_VS, PROBE_FS),
  ]);
  return {
    water, sky, probeProg, probe: makeSkyProbe(gl), ocean: makeOcean(gl),
    vao: gl.createVertexArray()!, grid: ringGrid(gl, camHeight), seaKey: "", last: time,
  };
}

/** One frame; `time` in seconds, `on` = which of the three cascades count. */
export function drawOcean(gl: WebGL2RenderingContext, r: OceanRes, size: Size, look: Look, p: OceanParams, sky: SkyParams, on: [boolean, boolean, boolean], time: number) {
  const stats = seaStats(p.sea);
  // A new sea state means new random amplitudes h̃0 for every cascade
  const key = JSON.stringify(p.sea);
  if (key !== r.seaKey) {
    let lMax = Infinity;
    CASCADES.forEach((c, i) => { uploadSpectrum(gl, r.ocean, i, initialSpectrum(p.sea, c, lMax, SEED + i).data); lMax = c.lMin; });
    r.seaKey = key;
  }
  const camHeight = Math.max(p.water.camHeight, stats.hs + 1);
  if (r.grid.height !== camHeight) { deleteGrid(gl, r.grid); r.grid = ringGrid(gl, camHeight); }
  const dt = Math.min(Math.max(time - r.last, 0), 0.1);
  r.last = time;
  const simTime = (time + 20) * p.water.speed;
  stepOcean(gl, r.ocean, {
    time: simTime, dt: dt * p.water.speed, chop: p.chop, on,
    foamBias: p.foam.bias, foamGain: p.foam.gain, foamLife: p.foam.life,
  });
  const w = { ...p.water, camHeight, foam: p.foam.amount };
  const u = oceanUniforms(w, sky, look, size.aspect, time, r.grid, { on, view: p.water.view, foamScale: p.foam.scale, hs: stats.hs });
  gl.useProgram(r.probeProg);
  applyUniforms(gl, r.probeProg, u);
  renderSkyProbe(gl, r.probe, r.probeProg, () => drawFullscreen(gl, r.vao));

  gl.viewport(0, 0, size.w, size.h);
  gl.disable(gl.DEPTH_TEST);
  gl.useProgram(r.sky);
  applyUniforms(gl, r.sky, u);
  drawFullscreen(gl, r.vao);

  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LESS);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.useProgram(r.water);
  applyUniforms(gl, r.water, u);
  gl.uniform1f(gl.getUniformLocation(r.water, "uPix"), 2 * Math.tan(look.fov / 2) / size.h);
  const bindTex = (unit: number, name: string, tex: WebGLTexture) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(gl.getUniformLocation(r.water, name), unit);
  };
  r.ocean.cascades.forEach((c, i) => { bindTex(i, `uDisp${i}`, c.disp); bindTex(3 + i, `uDeriv${i}`, c.deriv); });
  bindTex(6, "uFoam", currentFoam(r.ocean));
  bindSkyProbe(gl, r.water, r.probe, 7);
  drawGrid(gl, r.grid);
}
