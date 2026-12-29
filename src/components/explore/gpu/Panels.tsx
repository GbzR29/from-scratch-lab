"use client";

// ── What can be changed and read at each stage ───────────────────────────────

import { bufferCode, clipCode, fragmentGlsl, framebufferCode, layoutCode, rasterCode, VERTEX_GLSL } from "@/lib/gpu/code";
import { heightOf, LAYOUT, pixel, WIDTHS, type FragmentKind, type Run, type Scene, type Uniforms } from "@/lib/gpu/pipeline";
import type { GpuText } from "@/lib/explore/gpuText";
import { FloatEditor } from "./FloatEditor";
import { Choice, Code, Range, Swatch } from "./parts";
import type { Picked } from "./view";

interface Props {
  stage: number;
  scene: Scene; run: Run; picked: Picked;
  text: GpuText;
  /** A number as the page's language writes it. */
  number: (x: number, digits?: number) => string;
  /** Between the numbers of a list: a comma, or a semicolon where the comma is decimal. */
  comma: string;
  change: (next: Partial<Scene>) => void;
}

const PRESETS: { id: "correct" | "stride12" | "colour0" | "packed"; pos: Scene["pos"]; col: Scene["col"] }[] = [
  { id: "correct", ...LAYOUT },
  { id: "stride12", pos: { ...LAYOUT.pos, stride: 12 }, col: { ...LAYOUT.col, stride: 12 } },
  { id: "colour0", pos: LAYOUT.pos, col: { ...LAYOUT.col, offset: 0 } },
  { id: "packed", pos: { ...LAYOUT.pos, stride: 0 }, col: { ...LAYOUT.col, stride: 0 } },
];
const same = (a: Scene["pos"], b: Scene["pos"]) => a.stride === b.stride && a.offset === b.offset;
const DEG = 180 / Math.PI;

export function StagePanel(p: Props) {
  const { stage, text } = p;
  const [Controls, code] = ([
    [Memory, bufferCode(p.scene)], [Layout, layoutCode(p.scene)], [Shader, VERTEX_GLSL], [Clipping, clipCode()],
    [Raster, rasterCode(p.scene.width)], [Shading, fragmentGlsl(p.scene.fragment)], [Final, framebufferCode(p.scene)],
  ] as const)[stage];
  return <><Controls {...p} /><Code label={text.code}>{code}</Code></>;
}

// ── Before the pixels ────────────────────────────────────────────────────────

const Memory = ({ scene, picked, text, comma, change }: Props) => <FloatEditor point={comma === ";" ? "," : "."} bytes={scene.bytes} k={picked.float} text={text} onChange={(bytes) => change({ bytes })} />;

function Layout({ scene, run, text, number, comma, change }: Props) {
  const preset = PRESETS.find((x) => same(x.pos, scene.pos) && same(x.col, scene.col))?.id ?? null;
  const list = (v: number[]) => `(${v.slice(0, 3).map((x) => number(x)).join(`${comma} `)})`;
  const sliders = (["pos", "col"] as const).map((a) => {
    const name = a === "pos" ? "aPos" : "aColor", set = (part: Partial<Scene["pos"]>) => change({ [a]: { ...scene[a], ...part } });
    return (
      <div key={a} className="gp-attr" data-attr={a}>
        <Range label={`${name}, ${text.stride}`} value={scene[a].stride} min={0} max={32} step={4} show={String(scene[a].stride)} onChange={(stride) => set({ stride })} />
        <Range label={`${name}, ${text.offset}`} value={scene[a].offset} min={0} max={24} step={4} show={String(scene[a].offset)} onChange={(offset) => set({ offset })} />
      </div>
    );
  });
  return (
    <>
      <Choice label={text.presets} options={PRESETS.map((x) => [x.id, text[x.id]])} value={preset}
        onChange={(id) => { const { pos, col } = PRESETS.find((x) => x.id === id)!; change({ pos, col }); }} />
      <p className="gp-note" role="status">{[...run.pos, ...run.col].some((r) => r.oob) ? text.past : text.presetNotes[preset ?? "other"]}</p>
      <div className="gp-pair">{sliders}</div>
      <div className="gp-table"><table>
        <thead><tr><td /><th scope="col">aPos</th><th scope="col">aColor</th></tr></thead>
        <tbody>{run.pos.map((r, i) => (
          <tr key={i}><th scope="row">v{i}</th><td data-bad={r.oob || undefined}>{list(r.v)}</td><td data-bad={run.col[i].oob || undefined}><Swatch color={run.col[i].v} />{list(run.col[i].v)}</td></tr>
        ))}</tbody>
      </table></div>
    </>
  );
}

function Shader({ scene: { uniforms }, run, text, number, comma, change }: Props) {
  const set = (part: Partial<Uniforms>) => change({ uniforms: { ...uniforms, ...part } });
  const list = (v: readonly number[]) => v.map((x) => number(x)).join(`${comma} `);
  return (
    <>
      <div className="gp-pair">
        <Range label={text.turn} value={Math.round(uniforms.turn * DEG)} min={-180} max={180} step={3} show={`${Math.round(uniforms.turn * DEG)}°`} onChange={(x) => set({ turn: x / DEG })} />
        <Range label={text.scale} value={uniforms.scale} min={0.4} max={2.4} step={0.05} show={number(uniforms.scale)} onChange={(scale) => set({ scale })} />
        <Range label={text.move} value={uniforms.move} min={-1} max={1} step={0.05} show={number(uniforms.move)} onChange={(move) => set({ move })} />
        <Range label={text.tilt} value={Math.round(uniforms.tilt * DEG)} min={-60} max={60} step={2} show={`${Math.round(uniforms.tilt * DEG)}°`} onChange={(x) => set({ tilt: x / DEG })} />
      </div>
      <div className="gp-table"><table>
        <thead><tr><td /><th scope="col">aPos (x{comma} y{comma} z)</th><th scope="col">gl_Position (x{comma} y{comma} z{comma} w)</th></tr></thead>
        <tbody>{run.clip.map((c, i) => <tr key={i}><th scope="row">v{i}</th><td>{list(run.pos[i].v.slice(0, 3))}</td><td>{list(c)}</td></tr>)}</tbody>
      </table></div>
      <p className="gp-note">{text.wNote}</p>
    </>
  );
}

function Clipping({ run, text, number, comma }: Props) {
  const outside = (c: readonly number[]) => !(c[3] > 0) || [0, 1, 2].some((k) => !(Math.abs(c[k]) <= c[3]));
  const words = !run.poly.length ? text.nothing : !run.cut ? text.uncut
    : text.corners.replace("{n}", String(run.poly.length)).replace("{m}", String(run.poly.length - 2));
  return (
    <>
      <p className="gp-note" role="status">{words}</p>
      <div className="gp-table"><table>
        <thead><tr><td /><th scope="col">w</th><th scope="col">x/w{comma} y/w{comma} z/w</th><td /></tr></thead>
        <tbody>{run.clip.map((c, i) => (
          <tr key={i}><th scope="row">v{i}</th><td>{number(c[3])}</td><td>{c[3] > 0 ? c.slice(0, 3).map((x) => number(x / c[3])).join(`${comma} `) : "—"}</td><td data-bad>{outside(c) ? text.outside : ""}</td></tr>
        ))}</tbody>
      </table></div>
    </>
  );
}

// ── Pixels ───────────────────────────────────────────────────────────────────

const Heading = ({ picked: { pixel: { i, j } }, text, number, comma }: Props) => (
  <h3>{text.pixel} ({i}{comma} {j}), {text.centre} ({number(i + 0.5, 1)}{comma} {number(j + 0.5, 1)})</h3>
);
const chosen = ({ run, picked: { pixel: { i, j } } }: Props) => run.at.get(j * run.width + i);

function Raster(p: Props) {
  const { scene, run, text, number, change } = p, f = chosen(p);
  return (
    <>
      <Choice label={text.resolution} options={WIDTHS.map((w) => [w, `${w} × ${heightOf(w)}`])} value={scene.width} onChange={(width) => change({ width })} />
      <p className="gp-note" role="status">{text.covers.replace("{n}", String(run.fragments.length)).replace("{all}", String(run.width * run.height))}</p>
      <div className="gp-look" role="status">
        <Heading {...p} />
        {!f ? <p>{text.noFragment}</p> : (
          <>
            <span>{text.weights}</span>
            {f.w.map((w, k) => <div key={k} className="gp-share"><b>v{k}</b><i><i style={{ width: `${Math.max(0, Math.min(1, w)) * 100}%` }} /></i><output>{number(w)}</output></div>)}
          </>
        )}
      </div>
      <p className="gp-note">{text.weightsNote}</p>
    </>
  );
}

const KINDS: FragmentKind[] = ["blend", "flat", "stripes", "depth"];
function Shading(p: Props) {
  const { scene, text, number, comma, change } = p, f = chosen(p);
  const list = (v: readonly number[]) => `(${v.map((x) => number(x)).join(`${comma} `)})`;
  return (
    <>
      <Choice label={text.shaders} options={KINDS.map((k) => [k, text[k]])} value={scene.fragment} onChange={(fragment) => change({ fragment })} />
      <div className="gp-look" role="status">
        <Heading {...p} />
        {!f ? <p>{text.noFragment}</p> : (
          <dl><dt>vColor</dt><dd>{list(f.vColor)}</dd><dt>gl_FragCoord.z</dt><dd>{number(f.depth)}</dd><dt>FragColor</dt><dd><Swatch color={f.color} />{list(f.color)}</dd></dl>
        )}
      </div>
    </>
  );
}

function Final(p: Props) {
  const { scene, run, picked: { pixel: { i, j } }, text, number, change } = p, f = chosen(p);
  return (
    <>
      <Choice label={text.depthTest} options={[[true, text.on], [false, text.off]]} value={scene.depthTest} onChange={(depthTest) => change({ depthTest })} />
      <Range label={text.boxDepth} value={scene.boxDepth} min={0} max={1} step={0.01} show={number(scene.boxDepth)} onChange={(boxDepth) => change({ boxDepth })} />
      <div className="gp-look" role="status">
        <Heading {...p} />
        {!f ? <p>{text.noFragment}</p> : (
          <dl><dt>{text.fragmentDepth}</dt><dd>{number(f.depth, 3)}</dd><dt>{text.stored}</dt><dd>{number(f.stored, 3)}</dd></dl>
        )}
        <p>{f && <>{!scene.depthTest ? text.untested : f.kept ? text.written : text.discarded} </>}<span className="gp-whole">{text.finalColour}: <Swatch color={pixel(run, i, j)} /></span></p>
      </div>
      <p className="gp-note">{text.depthNote}</p>
    </>
  );
}
