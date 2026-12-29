"use client";

import { useRef, useState } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { Figure, Btn, Slider, Sliders, Row, f2, useVisible } from "@/components/lesson/kit/figure";
import { GLView, useAnimationTime, type Size } from "../../kit/gl/GLView";
import { SNOW_LOOK, drawSnow, initSnow, type SnowMode, type SnowRes, type SnowView } from "./deformScene";

// ── What this figure shows ────────────────────────────────────────────────────
// A 6 × 6 m patch of fresh snow whose surface is a 512² height texture. Each
// frame a stamp pass presses boots or a rolling snowball into it (ping-pong
// between two textures), and a 256² grid is pushed down by it in the vertex
// shader. The walker follows the pointer (or a finger) and walks a figure of
// eight on its own otherwise. Low sun + self-shadows are what make the prints
// readable; "the texture" shows the height map that drives everything.

export function DeformSnowFigure({ t }: { t?: TrackTranslations }) {
  const [view, setView] = useState<SnowView>("snow");
  const [mode, setMode] = useState<SnowMode>("boots");
  const [depth, setDepth] = useState(0.15);
  const [sink, setSink] = useState(0.75);
  const [berm, setBerm] = useState(0.15);
  const [refill, setRefill] = useState(0.03);
  const [sunDeg, setSunDeg] = useState(16);
  const [shadows, setShadows] = useState(true);
  const [above, setAbove] = useState(false);
  const [inset, setInset] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [resetTick, setResetTick] = useState(0);
  const vis = useVisible<HTMLDivElement>();
  const time = useAnimationTime(playing && vis.on);
  const hover = useRef<{ x: number; y: number } | null>(null);
  const resRef = useRef<SnowRes | null>(null);

  const init = async (gl: WebGL2RenderingContext) => (resRef.current = await initSnow(gl));
  const draw = (gl: WebGL2RenderingContext, r: SnowRes, size: Size) =>
    drawSnow(gl, r, size, { view, mode, depth, sink, berm, refill, sunDeg, shadows, above, inset, playing }, time, hover.current);

  const freshSnow = () => { if (resRef.current) resRef.current.reset = true; setResetTick(n => n + 1); };
  const viewNote: Record<SnowView, string> = {
    snow: tx(t, "figDeform_vSnow", "Move the pointer over the snow (or drag a finger) and the walker follows it; leave it alone and it walks a figure of eight. Each footprint is one stamp into the height texture in the corner: dark is pressed down, orange is snow pushed up beside the print. Lower the sun and the prints get deep shadows; switch shadows off and they almost vanish, because the shape alone, lit from the side with soft sky light, has little contrast."),
    mesh: tx(t, "figDeform_vMesh", "The grid the vertex shader moves: every vertex reads the height texture once and sinks by uDepth · (h − 1). With 256 vertices across 6 m there is one every 2.3 cm, so a boot's lugs, 2.8 cm apart, are close to the limit; the lighting, which reads the texture per pixel, shows more detail than the mesh holds."),
  };

  return (
    <Figure title={tx(t, "figDeform_title", "Footprints in deformable snow")}
      head={<>
        {(["snow", "mesh"] as SnowView[]).map(v => <Btn key={v} active={view === v} onClick={() => setView(v)}>{tx(t, `figDeform_view_${v}`, v === "snow" ? "snow" : "mesh")}</Btn>)}
      </>}
      controls={<>
        <Row>
          <Btn active={mode === "boots"} onClick={() => setMode("boots")}>{tx(t, "figDeform_boots", "boots")}</Btn>
          <Btn active={mode === "ball"} onClick={() => setMode("ball")}>{tx(t, "figDeform_ball", "snowball")}</Btn>
          <Btn onClick={freshSnow}>{tx(t, "figDeform_fresh", "fresh snow")}</Btn>
          <Btn active={playing} onClick={() => setPlaying(v => !v)}>{playing ? tx(t, "figDeform_pause", "pause") : tx(t, "figDeform_play", "play")}</Btn>
          <Btn active={shadows} onClick={() => setShadows(v => !v)}>{tx(t, "figDeform_shadows", "shadows")}</Btn>
          <Btn active={above} onClick={() => setAbove(v => !v)}>{tx(t, "figDeform_above", "from above")}</Btn>
          <Btn active={inset} onClick={() => setInset(v => !v)}>{tx(t, "figDeform_inset", "the texture")}</Btn>
        </Row>
        <Sliders>
          <Slider label={tx(t, "figDeform_depth", "snow depth")} value={depth} min={0.05} max={0.5} step={0.01} onChange={setDepth} fmt={v => `${Math.round(v * 100)} cm`} />
          <Slider label={tx(t, "figDeform_sink", "how far it sinks")} value={sink} min={0.1} max={1} step={0.01} onChange={setSink} fmt={v => `${Math.round(v * 100)}%`} />
          <Slider label={tx(t, "figDeform_berm", "pushed-up rim")} value={berm} min={0} max={0.4} step={0.01} onChange={setBerm} fmt={v => f2(v, 2)} />
          <Slider label={tx(t, "figDeform_refill", "snowfall refill k")} value={refill} min={0} max={0.4} step={0.005} onChange={setRefill} fmt={v => `${f2(v, 3)} /s`} />
          <Slider label={tx(t, "figDeform_sun", "sun height")} value={sunDeg} min={4} max={80} step={1} onChange={setSunDeg} fmt={v => `${v}°`} />
        </Sliders>
        <p className="text-[12px] text-[var(--text-main)] leading-relaxed">{viewNote[view]}</p>
      </>}
      note={tx(t, "figDeform_note", "Nothing here remembers a list of footprints. The texture is the memory: each frame reads last frame's texture and writes the next one, with h = min(h, the underside of whatever touches the snow), plus a little fresh snow that pulls every texel back towards 1 at the rate k. The snowball presses a spherical trench, so its print is as wide as the circle where the sphere cuts the snow's top, not as wide as the ball.")}>
      <div ref={vis.ref}>
        <GLView<SnowRes> init={init} draw={draw} look={SNOW_LOOK} onHover={n => { hover.current = n; }}
          frame={[time, view, mode, depth, sink, berm, refill, sunDeg, shadows, above, inset, resetTick]} aspect={16 / 9} />
      </div>
    </Figure>
  );
}
