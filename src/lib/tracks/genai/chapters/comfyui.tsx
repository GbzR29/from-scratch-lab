"use client";

// Generative AI 4: ComfyUI — what the program is, installing it, the first
// workflow (Workflow figure), each KSampler setting tied to the loop of lesson
// 2, a method for experiments, image-to-image and LoRA as small changes to the
// graph, the workflow as JSON, common errors and safety.

import { Callout, CodeBlock, H2, H3, IC, LessonTable } from "@/components/lesson/LessonComponents";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { KeyIdeas, Article, Lead, Goals } from "@/components/lesson/Prose";
import { Related } from "@/components/lesson/Related";
import { WorkflowFigure } from "@/components/lesson/figures/genai/WorkflowFigure";

export function ComfyuiContent({ t }: { t: TrackTranslations }) {
  return (
    <Article>
      <Lead>
        {tx(t, "genComfy_intro",
          "ComfyUI is a free, open source program that runs image models on your own computer. Instead of one text box and a button, it shows the whole machine as boxes joined by wires. That looks frightening the first time. You already know every box, though: they are the parts of the last lesson. Here we go from the download to the first image, and to understanding each setting instead of copying it.")}
      </Lead>

      <Goals t={t} id="genComfy" items={[
        "Install ComfyUI and put a model where it can find it.",
        "Explain the seven nodes of the text-to-image workflow and the wires between them.",
        "Relate seed, steps, cfg, sampler and denoise to the diffusion loop.",
        "Read an error message and find the node it is about.",
      ]} />

      <H2>{tx(t, "genComfy_installTitle", "Install it")}</H2>
      <p>
        {tx(t, "genComfy_installBody",
          "There are three ways to install ComfyUI, and the program is the same in all of them. Get it from its own site or repository, because pages with similar names exist.")}
      </p>
      <LessonTable
        headers={[tx(t, "genComfy_tWay", "Version"), tx(t, "genComfy_tFor", "For whom"), tx(t, "genComfy_tSys", "System")]}
        rows={[
          ["Desktop", tx(t, "genComfy_i1", "a normal installer; start here"), tx(t, "genComfy_i1s", "Windows 10 or later, macOS 13 or later with an Apple chip, Linux")],
          ["Portable", tx(t, "genComfy_i2", "a folder to unpack, which keeps everything in one place"), "Windows"],
          [tx(t, "genComfy_i3n", "Manual"), tx(t, "genComfy_i3", "people who already use Python and Git"), tx(t, "genComfy_i3s", "any")],
        ]}
      />
      <p>
        <a href="https://www.comfy.org/download" target="_blank" rel="noopener noreferrer">comfy.org/download</a>
        {" · "}
        <a href="https://docs.comfy.org/get_started/first_generation" target="_blank" rel="noopener noreferrer">{tx(t, "genComfy_docs", "the official guide to the first image (English)")}</a>
      </p>
      <p>
        {tx(t, "genComfy_gpu",
          "A graphics card matters more than the processor. Stable Diffusion 1.5 runs well on one with 6 GB of memory. Without one it still works on the processor, only much more slowly: minutes instead of seconds per image. SDXL and newer models ask for more memory. Leave some disk space too, since each model takes from 2 to more than 10 GB.")}
      </p>

      <H3>{tx(t, "genComfy_modelTitle", "Give it a model")}</H3>
      <p>
        {tx(t, "genComfy_modelBody",
          "ComfyUI is the machine, and it may come without a model. The official guide uses v1-5-pruned-emaonly-fp16.safetensors, a version of Stable Diffusion 1.5, and links to the download. The file goes in the checkpoints folder.")}
      </p>
      <CodeBlock lang="text" filename={tx(t, "genComfy_folder", "where the file goes")} t={t}>{`ComfyUI/
  models/
    checkpoints/     v1-5-pruned-emaonly-fp16.safetensors
    loras/           small additions to a model
    vae/             separate decoders, if a model needs one
  output/            your images: ComfyUI_00001_.png, ComfyUI_00002_.png…`}</CodeBlock>
      <p>
        {tx(t, "genComfy_modelAfter",
          "In the portable version this ComfyUI folder is inside ComfyUI_windows_portable. In the desktop version, the settings of the application show where the shared models folder is. If the program was already open, press R in its window to make it read the folders again.")}
      </p>

      <H2>{tx(t, "genComfy_wfTitle", "Read the first workflow")}</H2>
      <p>
        {tx(t, "genComfy_wfBody",
          "Each box is a node: a function that takes inputs on the left and gives outputs on the right. Each wire carries a result from one to the next. The whole drawing is a workflow. This figure is a map of the text-to-image workflow that ComfyUI offers as its first template. Explore it here before you open the real one.")}
      </p>
      <WorkflowFigure t={t} />
      <p>
        {tx(t, "genComfy_wfRead",
          "Read it from left to right and it says: load three networks; use one of them to turn two texts into vectors; prepare an empty latent of the right size; let the KSampler fill it with noise and clean it; decode it; save it. This is the route of one image from the previous lesson, and you can now hold each part in your hand.")}
      </p>

      <H3>{tx(t, "genComfy_runTitle", "Make the first image")}</H3>
      <ol className="list-decimal space-y-2 pl-6">
        <li>{tx(t, "genComfy_s1", "Open the text-to-image template. If you prefer to build it yourself, right-click an empty area and choose Add Node, or press N for the node library.")}</li>
        <li>{tx(t, "genComfy_s2", "In Load Checkpoint, choose the file you downloaded.")}</li>
        <li>{tx(t, "genComfy_s3", "In Empty Latent Image, set width and height to 512. Stable Diffusion 1.5 learned at that size, and at 1024 × 1024 it tends to repeat the subject.")}</li>
        <li>{tx(t, "genComfy_s4", "Write what you want in the node wired to positive, and what you want to avoid in the one wired to negative. The two nodes are identical: only the wire says which is which.")}</li>
        <li>{tx(t, "genComfy_s5", "Press Run, or Ctrl + Enter. The first image takes longer, because the model has to be read from the disk.")}</li>
      </ol>

      <H2>{tx(t, "genComfy_ksTitle", "The KSampler, setting by setting")}</H2>
      <p>
        {tx(t, "genComfy_ksBody",
          "Nearly every setting that people argue about is in this node. Each one is a variable of the loop you saw in the lesson on diffusion.")}
      </p>
      <LessonTable
        headers={[tx(t, "genComfy_tSet", "Setting"), tx(t, "genComfy_tIs", "In the loop"), tx(t, "genComfy_tStart", "Where to start")]}
        rows={[
          [<IC key="1">seed</IC>, tx(t, "genComfy_k1", "chooses the starting noise ε"), tx(t, "genComfy_k1s", "any number; keep it fixed while you compare")],
          [<IC key="2">control_after_generate</IC>, tx(t, "genComfy_k2", "what happens to the seed after each run: fixed, increment, decrement or randomize"), tx(t, "genComfy_k2s", "fixed to study, randomize to look for ideas")],
          [<IC key="3">steps</IC>, tx(t, "genComfy_k3", "how many times the network is asked"), tx(t, "genComfy_k3s", "20; more only if the image still changes")],
          [<IC key="4">cfg</IC>, tx(t, "genComfy_k4", "the guidance scale w"), tx(t, "genComfy_k4s", "6 to 8 for Stable Diffusion 1.5; otherwise what the model's page says")],
          [<IC key="5">sampler_name</IC>, tx(t, "genComfy_k5", "the rule that goes from one time to the next"), tx(t, "genComfy_k5s", "euler, the simplest one")],
          [<IC key="6">scheduler</IC>, tx(t, "genComfy_k6", "which times the steps visit"), "normal"],
          [<IC key="7">denoise</IC>, tx(t, "genComfy_k7", "how far back in time the process starts: 1.0 is pure noise, 0.0 leaves the input as it was"), tx(t, "genComfy_k7s", "1.0 for text to image")],
        ]}
      />

      <H3>{tx(t, "genComfy_expTitle", "Four experiments")}</H3>
      <p>
        {tx(t, "genComfy_expBody",
          "Set control_after_generate to fixed and change one thing at a time. Write down what you expect before you press Run.")}
      </p>
      <ol className="list-decimal space-y-2 pl-6">
        <li>{tx(t, "genComfy_x1", "Run with 4, 8, 20 and 40 steps. From which one on does the image stop changing?")}</li>
        <li>{tx(t, "genComfy_x2", "Go back to 20 steps and try cfg 1, 4, 8 and 16. Look at the contrast and at how closely the text is followed.")}</li>
        <li>{tx(t, "genComfy_x3", "Set batch_size to 4 in Empty Latent Image. The four images share everything except the noise.")}</li>
        <li>{tx(t, "genComfy_x4", "Change one word of the prompt. How much of the composition stays? What stays comes from the noise.")}</li>
      </ol>
      <Callout type="tip" t={t}>
        {tx(t, "genComfy_cache", "If you press Run twice with nothing changed, nothing happens. ComfyUI remembers each node's result and runs only the nodes whose inputs changed, and those that depend on them. So changing the prompt does not load the model again.")}
      </Callout>

      <H2>{tx(t, "genComfy_growTitle", "Grow the graph")}</H2>
      <p>
        {tx(t, "genComfy_growBody",
          "New features are small changes to the same graph. This is where the boxes start to pay off.")}
      </p>
      <LessonTable
        headers={[tx(t, "genComfy_tWant", "To do this"), tx(t, "genComfy_tChange", "Change this")]}
        rows={[
          [tx(t, "genComfy_g1", "Start from an image of yours"), tx(t, "genComfy_g1c", "replace Empty Latent Image with Load Image followed by VAE Encode, and lower denoise to about 0.6. At 0.3 the image barely changes; at 0.9 little of it is left")],
          [tx(t, "genComfy_g2", "Add a style or a character with a LoRA"), tx(t, "genComfy_g2c", "put Load LoRA between Load Checkpoint and everything that uses MODEL and CLIP. A LoRA is a small file of corrections to the weights of one family of models")],
          [tx(t, "genComfy_g3", "Use another model"), tx(t, "genComfy_g3c", "choose another file in Load Checkpoint, and set the size and the cfg that its page recommends. Newer families may need different loader nodes; begin with their own template")],
        ]}
      />

      <H3>{tx(t, "genComfy_jsonTitle", "Under the boxes there is text")}</H3>
      <p>
        {tx(t, "genComfy_jsonBody",
          "A workflow is saved as JSON, so it can be shared, compared and run by a program. This is one node in the format that ComfyUI's own server receives.")}
      </p>
      <CodeBlock lang="json" filename="workflow_api.json" t={t}>{`"6": {
  "class_type": "CLIPTextEncode",
  "inputs": {
    "clip": ["4", 1],
    "text": "a lighthouse at dusk, oil painting"
  }
}`}</CodeBlock>
      <p>
        {tx(t, "genComfy_jsonAfter",
          "\"6\" is the name of this node. The input clip is a wire: it comes from node \"4\", the checkpoint loader, from its output number 1. Counting starts at 0, so MODEL is 0, CLIP is 1 and VAE is 2. The input text is an ordinary value. Seven entries like this one are the whole workflow. The wires alone decide the order in which they run.")}
      </p>

      <H2>{tx(t, "genComfy_errTitle", "When it goes wrong")}</H2>
      <LessonTable
        headers={[tx(t, "genComfy_tSee", "What you see"), tx(t, "genComfy_tCause", "Usual cause and way out")]}
        rows={[
          ["Required input missing", tx(t, "genComfy_e1", "a wire is missing. The message names the node and the input")],
          ["Value not in list: ckpt_name", tx(t, "genComfy_e2", "the workflow asks for a model file that you do not have, or that has another name. Choose one of yours")],
          [tx(t, "genComfy_e3n", "Out of memory"), tx(t, "genComfy_e3", "the image or the batch is too large for the card. Reduce the size or batch_size, and close other programs that use the card")],
          [tx(t, "genComfy_e4n", "Red nodes in a workflow from the internet"), tx(t, "genComfy_e4", "it uses extensions, called custom nodes, that you do not have installed")],
          [tx(t, "genComfy_e5n", "Subject repeated or deformed"), tx(t, "genComfy_e5", "the size is far from the one the model was trained on")],
        ]}
      />
      <Callout type="warn" t={t}>
        {tx(t, "genComfy_safe", "A custom node is a Python program that runs with the same access to your computer that you have. Install only the ones you need, from authors you have a reason to trust. Prefer model files that end in .safetensors, which hold only numbers: the older .ckpt files can carry code. And remember that the PNG files contain your workflow, prompts included.")}
      </Callout>

      <KeyIdeas t={t} id="genComfy" items={[
        "A node is a function and a wire is its result. ComfyUI finds the order from the wires.",
        "Load Checkpoint gives three networks: MODEL goes to the KSampler, CLIP to the texts, VAE to the decoder.",
        "The KSampler is the diffusion loop: seed is the noise, steps the number of questions, cfg the guidance.",
        "Keep the seed fixed and change one setting at a time.",
      ]} />

      <Related t={t} links={[
        { track: "GenerativeAI", id: "stable-diffusion", title: tx(t, "genComfy_rel1", "How Stable Diffusion Works"), why: tx(t, "genComfy_rel1b", "what each of the three networks does inside.") },
        { track: "GenerativeAI", id: "prompt-engineering", title: tx(t, "genComfy_rel2", "Prompt Engineering, with Experiments"), why: tx(t, "genComfy_rel2b", "what to write in those two text nodes.") },
      ]} />
    </Article>
  );
}
