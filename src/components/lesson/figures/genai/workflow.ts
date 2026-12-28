// ── ComfyUI's text-to-image workflow, as data ────────────────────────────────
// The seven nodes and nine links of the first workflow in ComfyUI's own guide
// (docs.comfy.org/get_started/first_generation), with the class names its API
// uses (script_examples/basic_api_example.py). Read by WorkflowFigure.

export type Kind = "MODEL" | "CLIP" | "VAE" | "CONDITIONING" | "LATENT" | "IMAGE";
export type NodeId = "ckpt" | "pos" | "neg" | "empty" | "sampler" | "decode" | "save";

export type WfNode = {
  id: NodeId;
  /** The name on the node in ComfyUI. */
  name: string;
  x: number; y: number; w: number;
  inputs: { name: string; kind: Kind }[];
  outputs: Kind[];
};

export const NODES: WfNode[] = [
  { id: "ckpt", name: "Load Checkpoint", x: 8, y: 92, w: 118, inputs: [], outputs: ["MODEL", "CLIP", "VAE"] },
  { id: "pos", name: "CLIP Text Encode (+)", x: 172, y: 20, w: 136, inputs: [{ name: "clip", kind: "CLIP" }], outputs: ["CONDITIONING"] },
  { id: "neg", name: "CLIP Text Encode (−)", x: 172, y: 92, w: 136, inputs: [{ name: "clip", kind: "CLIP" }], outputs: ["CONDITIONING"] },
  { id: "empty", name: "Empty Latent Image", x: 172, y: 164, w: 136, inputs: [], outputs: ["LATENT"] },
  { id: "sampler", name: "KSampler", x: 354, y: 62, w: 112, inputs: [
    { name: "model", kind: "MODEL" }, { name: "positive", kind: "CONDITIONING" },
    { name: "negative", kind: "CONDITIONING" }, { name: "latent_image", kind: "LATENT" }], outputs: ["LATENT"] },
  { id: "decode", name: "VAE Decode", x: 512, y: 62, w: 100, inputs: [{ name: "samples", kind: "LATENT" }, { name: "vae", kind: "VAE" }], outputs: ["IMAGE"] },
  { id: "save", name: "Save Image", x: 512, y: 156, w: 100, inputs: [{ name: "images", kind: "IMAGE" }], outputs: [] },
];

export type Link = { from: NodeId; out: number; to: NodeId; input: number };

export const LINKS: Link[] = [
  { from: "ckpt", out: 0, to: "sampler", input: 0 },
  { from: "ckpt", out: 1, to: "pos", input: 0 },
  { from: "ckpt", out: 1, to: "neg", input: 0 },
  { from: "ckpt", out: 2, to: "decode", input: 1 },
  { from: "pos", out: 0, to: "sampler", input: 1 },
  { from: "neg", out: 0, to: "sampler", input: 2 },
  { from: "empty", out: 0, to: "sampler", input: 3 },
  { from: "sampler", out: 0, to: "decode", input: 0 },
  { from: "decode", out: 0, to: "save", input: 0 },
];

export const node = (id: NodeId) => NODES.find((n) => n.id === id)!;

/** The nodes in an order where each one runs after everything it needs. */
export function runOrder(links: Link[] = LINKS): NodeId[] {
  const done: NodeId[] = [];
  while (done.length < NODES.length) {
    const next = NODES.find((n) => !done.includes(n.id) && links.every((l) => l.to !== n.id || done.includes(l.from)));
    if (!next) break;
    done.push(next.id);
  }
  return done;
}

/** The inputs left without a link when some links are cut. */
export const missing = (cut: number[]) => cut.map((i) => ({ node: node(LINKS[i].to), input: node(LINKS[i].to).inputs[LINKS[i].input].name }));
