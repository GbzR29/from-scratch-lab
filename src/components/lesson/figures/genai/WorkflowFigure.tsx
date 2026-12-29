"use client";

import { useRef, useState } from "react";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { Btn, C, Figure, Readout, Row, useFrame, useVisible } from "@/components/lesson/kit/figure";
import { LINKS, NODES, missing, node, runOrder, type Kind, type Link, type NodeId, type WfNode } from "./workflow";

// ── What this figure shows ────────────────────────────────────────────────────
// The text-to-image workflow of ComfyUI as a graph to explore: click a node for
// what it does, click a link to cut it, and run it to see the order and what
// travels along each wire. A drawing of the interface, not ComfyUI itself.

const HEAD = 17, ROW = 13;
const COLOR: Record<Kind, string> = { MODEL: C.purple, CLIP: C.amber, VAE: C.red, CONDITIONING: C.orange, LATENT: C.pink, IMAGE: C.sky };
const heightOf = (n: WfNode) => HEAD + 5 + ROW * (n.inputs.length + n.outputs.length);
const inAt = (n: WfNode, i: number) => ({ x: n.x, y: n.y + HEAD + 10 + ROW * i });
const outAt = (n: WfNode, i: number) => ({ x: n.x + n.w, y: n.y + HEAD + 10 + ROW * (n.inputs.length + i) });
const ORDER = runOrder();

function wire({ from, out, to, input }: Link) {
  const a = outAt(node(from), out), b = inAt(node(to), input);
  if (to === "save") return `M${a.x},${a.y} C${a.x + 22},${a.y + 14} ${b.x - 34},${b.y - 26} ${b.x},${b.y}`;
  // The VAE link goes under everything between the first node and the last ones
  if (from === "ckpt" && to === "decode") return `M${a.x},${a.y} C${a.x + 40},${a.y + 170} ${b.x - 40},${b.y + 190} ${b.x},${b.y}`;
  if (from === "ckpt" && to === "sampler") return `M${a.x},${a.y} C${a.x + 40},${a.y - 175} ${b.x - 40},${b.y - 130} ${b.x},${b.y}`;
  const d = Math.max(20, (b.x - a.x) / 2);
  return `M${a.x},${a.y} C${a.x + d},${a.y} ${b.x - d},${b.y} ${b.x},${b.y}`;
}

export function WorkflowFigure({ t }: { t?: TrackTranslations }) {
  const vis = useVisible<HTMLDivElement>();
  const [open, setOpen] = useState<NodeId>("sampler");
  const [cut, setCut] = useState<number[]>([]);
  const [at, setAt] = useState<number | null>(null);        // position in ORDER while running
  const clock = useRef(0);
  const L = (k: string, en: string) => tx(t, `figGenWf_${k}`, en);

  useFrame(at !== null && vis.on, (dt) => {
    clock.current += dt;
    if (clock.current < 1.1) return;
    clock.current = 0;
    setAt((i) => (i === null || i + 1 >= ORDER.length ? null : i + 1));
    if (at !== null && at + 1 < ORDER.length) setOpen(ORDER[at + 1]);
  });

  const text: Record<NodeId, { does: string; idea: string }> = {
    ckpt: {
      does: L("ckptDoes", "Reads one file from the checkpoints folder and splits it into the three networks inside it: the denoiser (MODEL), the text encoder (CLIP) and the decoder (VAE)."),
      idea: L("ckptIdea", "Three trained networks, one file. Changing ckpt_name changes everything the model can draw."),
    },
    pos: {
      does: L("posDoes", "Turns what you want to see into vectors, with the CLIP of the checkpoint. The output, CONDITIONING, is one vector per token of the prompt."),
      idea: L("posIdea", "The condition c of the lessons. It reaches the denoiser through cross-attention."),
    },
    neg: {
      does: L("negDoes", "The same node, with what you want to stay away from. It may be left empty."),
      idea: L("negIdea", "It takes the place of \"no condition\" in classifier-free guidance: each step moves away from this answer."),
    },
    empty: {
      does: L("emptyDoes", "Decides the size: width and height in pixels, and batch_size, how many images at once. It outputs a latent full of zeros, 8 times smaller on each side."),
      idea: L("emptyIdea", "Only the shape matters here. The noise is added by the KSampler, from its seed."),
    },
    sampler: {
      does: L("samplerDoes", "Adds the noise chosen by the seed, then runs the loop of reverse diffusion: ask the model, take a step, repeat. Its settings are seed, steps, cfg, sampler_name, scheduler and denoise."),
      idea: L("samplerIdea", "This node is the generate() function of this track's lesson that builds a diffusion model. Almost all of the waiting happens here."),
    },
    decode: {
      does: L("decodeDoes", "Turns the finished latent into an image: 64 × 64 × 4 numbers become 512 × 512 × 3."),
      idea: L("decodeIdea", "The decoder of the latent map. It invents the fine texture that the latent only summarises."),
    },
    save: {
      does: L("saveDoes", "Writes a PNG in the output folder. ComfyUI also stores the workflow inside the file: drag the image back into the window and the graph returns."),
      idea: L("saveIdea", "The recipe travels with the image, so be aware of it when you share one."),
    },
  };

  const gone = missing(cut), run = () => {
    if (at !== null) { setAt(null); return; }
    clock.current = 0; setAt(0); setOpen(ORDER[0]);
  };
  const toggle = (i: number) => { setAt(null); setCut((c) => (c.includes(i) ? c.filter((k) => k !== i) : [...c, i])); };
  const ran = (id: NodeId) => at !== null && ORDER.indexOf(id) <= at;
  const info = node(open);

  return (
    <Figure
      title={L("title", "The first workflow: seven nodes, nine links")}
      head={<>
        <Btn active={at !== null} onClick={gone.length ? () => {} : run}>{at !== null ? L("stop", "stop") : L("run", "run")}</Btn>
        <Btn onClick={() => { setCut([]); setAt(null); }}>{L("fix", "reconnect all")}</Btn>
      </>}
      controls={<>
        <Row>{NODES.map((n) => <Btn key={n.id} active={open === n.id} onClick={() => setOpen(n.id)}>{n.name}</Btn>)}</Row>
        {gone.length > 0
          ? <Row>{gone.map((m) => <Readout key={m.node.id + m.input} color={C.red}>{L("missing", "Required input missing")}: {m.node.name} · {m.input}</Readout>)}</Row>
          : at !== null && <Row><Readout color={C.green}>{at + 1} / {ORDER.length} · {node(ORDER[at]).name}</Readout></Row>}
        <div aria-live="polite" className="min-h-[7.5rem] rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 text-[13px] leading-relaxed text-[var(--text-muted)]">
          <p className="font-semibold text-[var(--text-main)]">{info.name}</p>
          <p className="mt-1">{text[open].does}</p>
          <p className="mt-1.5"><span className="text-[var(--primary)]">{L("idea", "The idea behind it")}: </span>{text[open].idea}</p>
        </div>
      </>}
      note={L("note", "Click a node to read what it does. Each output can only go into an input of the same type, and the colour of the wire is the type. Click a wire to cut it: the workflow no longer runs, and the message names the input to fix. Press run to see the order: nobody writes it down, ComfyUI works it out from the wires, since a node can only start when everything it needs has arrived.")}
    >
      <div ref={vis.ref} className="p-2">
        <svg viewBox="0 -16 620 278" className="block h-auto w-full" role="img" aria-label={L("title", "The first workflow: seven nodes, nine links")}>
          {LINKS.map((l, i) => {
            const kind = node(l.from).outputs[l.out], off = cut.includes(i), d = wire(l);
            return (
              <g key={i} onClick={() => toggle(i)} className="cursor-pointer">
                <path d={d} fill="none" stroke="transparent" strokeWidth={12} />
                <path d={d} fill="none" stroke={COLOR[kind]} strokeWidth={ran(l.from) ? 3 : 1.8} strokeOpacity={off ? 0.35 : 0.9} strokeDasharray={off ? "2 6" : undefined} />
              </g>
            );
          })}
          {NODES.map((n) => {
            const h = heightOf(n), lit = at !== null && ORDER[at] === n.id, bad = gone.some((m) => m.node.id === n.id);
            return (
              <g key={n.id} onClick={() => setOpen(n.id)} className="cursor-pointer">
                <rect x={n.x} y={n.y} width={n.w} height={h} rx={5} fill="var(--card)" stroke={bad ? C.red : lit ? C.green : open === n.id ? "var(--primary)" : "var(--border-strong)"} strokeWidth={lit || bad || open === n.id ? 2 : 1} />
                <text x={n.x + 7} y={n.y + 12} fontSize={9.5} fontWeight={700} fill="var(--text-main)">{n.name}</text>
                <line x1={n.x} x2={n.x + n.w} y1={n.y + HEAD} y2={n.y + HEAD} stroke="var(--border)" />
                {n.inputs.map((p, i) => {
                  const q = inAt(n, i);
                  return <g key={p.name}><circle cx={q.x} cy={q.y} r={3.4} fill={COLOR[p.kind]} /><text x={q.x + 8} y={q.y + 3} fontSize={8.5} fontFamily="monospace" fill="var(--text-muted)">{p.name}</text></g>;
                })}
                {n.outputs.map((kind, i) => {
                  const q = outAt(n, i);
                  return <g key={kind}><circle cx={q.x} cy={q.y} r={3.4} fill={COLOR[kind]} /><text x={q.x - 8} y={q.y + 3} fontSize={8.5} fontFamily="monospace" textAnchor="end" fill="var(--text-muted)">{kind}</text></g>;
                })}
              </g>
            );
          })}
        </svg>
      </div>
    </Figure>
  );
}
