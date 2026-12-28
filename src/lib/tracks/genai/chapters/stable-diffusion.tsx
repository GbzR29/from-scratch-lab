"use client";

// Generative AI 3: Stable Diffusion = diffusion + three ideas. The latent space
// of a VAE (LatentMap figure, the 48× count), text through CLIP and
// cross-attention, classifier-free guidance (worked example, Cfg figure); the
// whole route of one image; SD 1.5 vs SDXL; limits, data, licences and people.

import { Callout, H2, LessonTable } from "@/components/lesson/LessonComponents";
import { Equation } from "@/components/lesson/Tex";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { KeyIdeas, Article, Lead, Goals } from "@/components/lesson/Prose";
import { Related } from "@/components/lesson/Related";
import { LatentMapFigure } from "@/components/lesson/figures/genai/LatentMapFigure";
import { CfgFigure } from "@/components/lesson/figures/genai/CfgFigure";

const r = String.raw;

export function StableDiffusionContent({ t }: { t: TrackTranslations }) {
  return (
    <Article>
      <Lead>
        {tx(t, "genSd_intro",
          "The model of the last lesson draws 16 × 16 icons of three classes. Stable Diffusion draws detailed images of almost anything from a sentence, on a home graphics card. The loop is the same. Three ideas make the difference: work in a compressed space, let the network read the text, and exaggerate what the text asks for.")}
      </Lead>

      <Goals t={t} id="genSd" items={[
        "Name the three networks inside a Stable Diffusion checkpoint and say what each one does.",
        "Calculate the size of the latent for a given image size.",
        "Apply the classifier-free guidance formula by hand, and predict what too much of it does.",
        "Follow one image from the prompt to the final pixels.",
      ]} />

      <H2>{tx(t, "genSd_latTitle", "Idea 1: do the work in a smaller space")}</H2>
      <p>
        {tx(t, "genSd_latBody",
          "A colour image of 512 × 512 has 786 432 numbers, and the denoiser would have to process all of them at every step. Most of them are predictable: next to a blue sky pixel there is usually another blue sky pixel. An autoencoder takes advantage of that. It is made of two networks trained together. The encoder squeezes the image into a short list of numbers, the latent. The decoder rebuilds the image from the latent alone. To do well, the pair has to discover which few numbers describe an image best.")}
      </p>
      <p>
        {tx(t, "genSd_latFig",
          "This figure has an extreme version: a small autoencoder that squeezes the 256 pixels of our icons into just two numbers. Two numbers are a point on a plane, so for once we can look at a whole latent space.")}
      </p>
      <LatentMapFigure t={t} />
      <p>
        {tx(t, "genSd_latVae",
          "It is a variational autoencoder, a VAE. During training, the encoder's answer is shaken with a bit of noise before it reaches the decoder, and the points are pulled towards the centre. Neighbouring points therefore have to decode to similar images, and the plane fills up without large holes. Stable Diffusion's autoencoder is far less extreme. It shrinks each side 8 times and keeps 4 numbers per position.")}
      </p>
      <Equation label={tx(t, "genSd_eqLat", "How much smaller the latent is")}
        where={[
          [r`512 \cdot 512 \cdot 3`, tx(t, "genSd_wImg", "the image: width, height and three colours")],
          [r`64 \cdot 64 \cdot 4`, tx(t, "genSd_wLat", "the latent: each side divided by 8, and 4 channels")],
        ]}>
        {r`\frac{512 \cdot 512 \cdot 3}{64 \cdot 64 \cdot 4} = \frac{786\,432}{16\,384} = 48`}
      </Equation>
      <p>
        {tx(t, "genSd_latWhy",
          "Diffusion runs from start to end on those 16 384 numbers. The decoder turns them into pixels once, after the last step. This is called latent diffusion, and it is what brought these models to ordinary graphics cards. The price is that the autoencoder loses something: small faces and small letters may already be damaged by the compression, before the diffusion makes any mistake of its own.")}
      </p>

      <H2>{tx(t, "genSd_textTitle", "Idea 2: let the network read")}</H2>
      <p>
        {tx(t, "genSd_textBody",
          "Our small model receives the class as three numbers. A sentence needs more. First it is cut into tokens, which are words or pieces of words. Then a text encoder, a transformer called CLIP, turns each token into a vector: 768 numbers in Stable Diffusion 1.5. CLIP was trained on pairs of images and captions, to give matching pairs similar vectors. So its vectors for \"dusk\" and \"sunset\" are close because their images look alike. CLIP reads at most 77 tokens at a time, and two of those mark the beginning and the end.")}
      </p>
      <p>
        {tx(t, "genSd_attnBody",
          "The denoiser consults those vectors through cross-attention, at several points of the network. It is the attention of the AI track with one change: the questions come from the image and the answers come from the text. Each position of the latent asks which words matter to it, and receives a mixture of their vectors.")}
      </p>
      <Equation label={tx(t, "genSd_eqAttn", "Cross-attention")}
        where={[
          [r`Q`, tx(t, "genSd_wQ", "the queries: one vector for each position of the latent (\"what am I looking for?\")")],
          [r`K`, tx(t, "genSd_wK", "the keys: one vector for each token of the prompt (\"what do I offer?\")")],
          [r`V`, tx(t, "genSd_wV", "the values: one vector for each token, the information that is handed over")],
          [r`d`, tx(t, "genSd_wD", "the length of the query and key vectors; dividing by its square root keeps the scores moderate")],
          [r`\operatorname{softmax}`, tx(t, "genSd_wSoft", "turns the scores of each position into weights that add up to 1")],
        ]}>
        {r`\operatorname{softmax}\!\left(\frac{Q K^{\mathsf T}}{\sqrt{d}}\right) V`}
      </Equation>
      <p>
        {tx(t, "genSd_unet",
          "The denoiser itself is a U-Net, a convolutional network in the shape of a U. It shrinks the latent to see the whole composition, enlarges it again to place the details, and has bridges that carry fine information from the way down to the way up. Newer models replace the U-Net with a transformer. The loop around it stays.")}
      </p>

      <H2>{tx(t, "genSd_cfgTitle", "Idea 3: exaggerate the prompt")}</H2>
      <p>
        {tx(t, "genSd_cfgBody",
          "A network trained on images and captions follows the text only loosely, because real captions describe their images loosely. Classifier-free guidance, or CFG, was proposed by Ho and Salimans in 2022. During training, the condition is sometimes erased, 10 % of the time for Stable Diffusion 1.5, so one network learns two jobs: denoise with the text and denoise without it. During generation, both questions are asked at every step. The difference between the two answers is exactly what the text contributes, and we can multiply it.")}
      </p>
      <Equation label={tx(t, "genSd_eqCfg", "Classifier-free guidance")}
        where={[
          [r`\hat{y}`, tx(t, "genSd_wY", "the answer that the step will use")],
          [r`f(x_t, \varnothing)`, tx(t, "genSd_wNone", "the network's answer without the text; ∅ is the empty condition")],
          [r`f(x_t, c)`, tx(t, "genSd_wCond", "its answer with the text c")],
          [r`w`, tx(t, "genSd_wW", "the guidance scale, called cfg in most tools: 0 ignores the text, 1 uses it as trained, more than 1 exaggerates")],
        ]}>
        {r`\hat{y} = f(x_t, \varnothing) + w\,\big(f(x_t, c) - f(x_t, \varnothing)\big)`}
      </Equation>
      <p>
        {tx(t, "genSd_cfgWorked",
          "Take one pixel. Without the text the network says 0.4, and with it 0.6: the text adds 0.2. With w = 3 the step uses 0.4 + 3 · 0.2 = 1.0, a value that neither answer contained. That is the strength of the method and its danger. The original paper writes the formula with a w that is one less than this one, so its w = 2 is a cfg of 3 here.")}
      </p>
      <CfgFigure t={t} />
      <p>
        {tx(t, "genSd_cfgAfter",
          "The model in the figure hides its class once in every ten training images, so this is real guidance and not a drawing of it. At w = 0 the 24 images differ by 0.135 per pixel on average. At w = 1, with the planet, by 0.067: the condition removes variety, as it should. Towards w = 8 the images are damaged. In Stable Diffusion the same excess shows as burnt colours and hard contrast. Values between about 5 and 8 are a common starting point there, but the right range depends on the model, and some recent ones are made to run at 1.")}
      </p>
      <Callout type="info" t={t}>
        {tx(t, "genSd_negative", "The negative prompt is this same formula with a different text in the place of ∅. The step then moves away from the answer to the negative prompt instead of the answer to nothing. It is a direction to avoid, not a ban, and at cfg 1 it has no effect, because f(x, ∅) cancels out.")}
      </Callout>

      <H2>{tx(t, "genSd_routeTitle", "The route of one image")}</H2>
      <LessonTable
        headers={["", tx(t, "genSd_tStep", "What happens"), tx(t, "genSd_tNet", "Network"), tx(t, "genSd_tSize", "Size (SD 1.5, 512 × 512)")]}
        rows={[
          ["1", tx(t, "genSd_r1", "the prompt and the negative prompt become vectors"), tx(t, "genSd_r1n", "text encoder"), "77 × 768"],
          ["2", tx(t, "genSd_r2", "the seed gives a latent of pure noise"), "—", "64 × 64 × 4"],
          ["3", tx(t, "genSd_r3", "20 to 30 steps: ask with and without the text, combine with CFG, step"), "U-Net", "64 × 64 × 4"],
          ["4", tx(t, "genSd_r4", "the finished latent becomes an image"), tx(t, "genSd_r4n", "VAE decoder"), "512 × 512 × 3"],
        ]}
      />
      <p>
        {tx(t, "genSd_ckpt",
          "A checkpoint is one file with these three networks. The encoder half of the VAE is in it too. It is needed when you start from an image instead of noise: encode the image, add noise up to a time in the middle, and begin the reverse process from there. That is image-to-image, and the setting called denoise says how far towards pure noise you go.")}
      </p>
      <LessonTable
        headers={["", "Stable Diffusion 1.5", "SDXL 1.0"]}
        rows={[
          [tx(t, "genSd_v1", "U-Net parameters"), "860 M", "2.6 B"],
          [tx(t, "genSd_v2", "Text encoders"), "CLIP ViT-L", "CLIP ViT-L + OpenCLIP ViT-bigG"],
          [tx(t, "genSd_v3", "Numbers per token"), "768", "2 048"],
          [tx(t, "genSd_v4", "Usual image size"), "512 × 512", "1024 × 1024"],
          [tx(t, "genSd_v5", "Latent"), "64 × 64 × 4", "128 × 128 × 4"],
          [tx(t, "genSd_v6", "Licence"), "CreativeML OpenRAIL-M", "CreativeML Open RAIL++-M"],
        ]}
      />

      <H2>{tx(t, "genSd_dataTitle", "Limits, data and people")}</H2>
      <p>
        {tx(t, "genSd_limits",
          "The authors list the limits on the models' own pages. They do not reach perfect photorealism, they do not write legible text, their autoencoder loses detail, and they have trouble with compositions such as \"a red cube on top of a blue sphere\". Stable Diffusion 1.5 was trained mostly with English captions, so it understands other languages worse and draws the world as those captions describe it.")}
      </p>
      <p>
        {tx(t, "genSd_data",
          "Version 1.5 learned from LAION, a collection of links to images found on the web, with the text that came with them. The people who made those images were not asked. Whether that is lawful is being argued in courts, with answers that vary by country, and whether it is fair is a question you may well answer differently from the law. A licence such as OpenRAIL sets rules for using the model, including forbidden uses. It does not settle the rights over an image that resembles somebody's work.")}
      </p>
      <Callout type="warn" t={t}>
        {tx(t, "genSd_people", "Do not make realistic images of real people without their agreement, and do not present a generated image as a photograph of something that happened. If you train a model or a LoRA on someone's work or face, ask first. For commercial use, read the licence of each model you use: checkpoints made by the community often carry their own.")}
      </Callout>

      <KeyIdeas t={t} id="genSd" items={[
        "Latent diffusion runs the loop on a compressed version of the image, 48 times smaller in Stable Diffusion 1.5, and decodes once at the end.",
        "The text encoder turns each token into a vector, and cross-attention lets every position of the image consult those vectors.",
        "CFG multiplies the difference between the answers with and without the text. Too little ignores the prompt, too much damages the image.",
        "A checkpoint holds three networks: text encoder, denoiser and VAE.",
      ]} />

      <Related t={t} links={[
        { track: "AI", id: "attention", title: tx(t, "genSd_rel1", "Attention"), why: tx(t, "genSd_rel1b", "queries, keys and values, worked by hand.") },
        { track: "AI", id: "cnn", title: tx(t, "genSd_rel2", "Convolutional Neural Networks"), why: tx(t, "genSd_rel2b", "the layers that a U-Net is made of.") },
        { track: "GenerativeAI", id: "comfyui", title: tx(t, "genSd_rel3", "ComfyUI for Beginners"), why: tx(t, "genSd_rel3b", "the same route, as boxes and wires that you can run.") },
      ]} />
    </Article>
  );
}
