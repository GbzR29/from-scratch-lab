"use client";

// Generative AI 1: what "generating an image" means — an image as a point in a
// space with one axis per pixel, why random pixels never make a picture
// (SeedGrid figure), a model as a map from random numbers to drawings, the
// seed, the four families of image generators, generating vs copying.

import { Callout, H2, LessonTable } from "@/components/lesson/LessonComponents";
import { Equation } from "@/components/lesson/Tex";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { KeyIdeas, Article, Lead, Goals } from "@/components/lesson/Prose";
import { Related } from "@/components/lesson/Related";
import { SeedGridFigure } from "@/components/lesson/figures/genai/SeedGridFigure";

const r = String.raw;

export function HowAiMakesImagesContent({ t }: { t: TrackTranslations }) {
  return (
    <Article>
      <Lead>
        {tx(t, "genHow_intro",
          "You type a sentence, wait a few seconds and a picture appears that nobody drew. This track takes that machine apart until you can build a small one yourself. We start with the question behind all of it: what does it mean for a program to make up an image? The answer needs no neural network yet, only an idea of what an image is to a computer and what a random number can do.")}
      </Lead>

      <Goals t={t} id="genHow" items={[
        "Describe an image as a point in a space with one axis per pixel.",
        "Say why random pixels never form a picture, with numbers.",
        "Explain what a seed is, and why the same seed gives the same image.",
        "Tell apart autoregressive models, VAEs, GANs and diffusion models by how they produce an image.",
      ]} />

      <H2>{tx(t, "genHow_pointTitle", "An image is a point")}</H2>
      <p>
        {tx(t, "genHow_pointBody",
          "To a computer, a grey image of 16 × 16 pixels is a list of 256 numbers, from 0 (black) to 1 (white). Two numbers are a point on a plane and three are a point in a room. In the same way, 256 numbers are a point in a space with 256 axes, one for each pixel. You cannot picture that space, but you can calculate in it: distances, averages and straight lines work as they do on paper. Every image of that size that could ever exist is one point there: every letter, every face, every frame of every film, shrunk to 16 × 16.")}
      </p>
      <p>
        {tx(t, "genHow_countBody",
          "How many points are there? With 256 shades of grey per pixel, the choices multiply, one factor of 256 for each pixel.")}
      </p>
      <Equation label={tx(t, "genHow_eqCount", "How many 16 × 16 grey images exist")}
        where={[
          [r`256`, tx(t, "genHow_wShades", "the number of shades one pixel can have, with one byte per pixel")],
          [r`16 \cdot 16`, tx(t, "genHow_wPixels", "the number of pixels; each one multiplies the count by 256")],
        ]}>
        {r`256^{\,16 \cdot 16} = 256^{256} \approx 10^{616}`}
      </Equation>
      <p>
        {tx(t, "genHow_countWhy",
          "The observable universe has around 10⁸⁰ atoms, so this number is beyond any comparison, and these are tiny images. Almost all of those points look like the static of an old television. The ones that look like something are an unimaginably small part of the space. They are not scattered at random, though: move a planet one pixel to the left and you get another point nearby, which is also a planet. The drawings form thin, connected regions in an ocean of static.")}
      </p>

      <H2>{tx(t, "genHow_randomTitle", "Random pixels against a trained model")}</H2>
      <p>
        {tx(t, "genHow_randomBody",
          "Here is the simplest image generator there is: choose every pixel at random. It can produce any image, so in principle it could draw a planet. Try to get one. Then switch to the trained model, a small neural network that learned from drawings of moons, planets and stars.")}
      </p>
      <SeedGridFigure t={t} />
      <p>
        {tx(t, "genHow_randomAfter",
          "Both modes start from the same 256 random numbers. The difference is what happens to them afterwards. The first mode shows them as they are. The model moves each random point, little by little, until it lands in a region where drawings live. That is the whole definition of a generative model of images: a function that takes random numbers and returns points from the regions where real images are.")}
      </p>

      <H2>{tx(t, "genHow_distTitle", "Learning where the images are")}</H2>
      <p>
        {tx(t, "genHow_distBody",
          "A classifier, the kind of network in the AI track, answers a question about an image: is this a cat? A generative model has a harder job. It has to know which images are likely in the first place. In the language of probability, it learns a distribution: a rule that gives a high value to points that look like the training images and practically zero to static. To generate is to draw a sample from that distribution, as you draw a number by rolling a die.")}
      </p>
      <Equation label={tx(t, "genHow_eqSample", "Generating is sampling")}
        where={[
          [r`x`, tx(t, "genHow_wX", "an image: all of its pixels, as one point")],
          [r`c`, tx(t, "genHow_wC", "the condition, what you ask for: a class such as \"planet\", or a sentence")],
          [r`p(x \mid c)`, tx(t, "genHow_wP", "the learned distribution: how likely each image is, given the condition. The bar reads \"given\"")],
          [r`\sim`, tx(t, "genHow_wSim", "\"is drawn at random from\"")],
        ]}>
        {r`x \sim p(x \mid c)`}
      </Equation>
      <p>
        {tx(t, "genHow_distCond",
          "The condition is what turns a generator into a tool. In the figure it is one of three classes. In Stable Diffusion it is a text. The condition does not contain the image: \"a planet\" leaves open where it is, how large and how tilted. The random numbers fill in everything the condition does not say. That is why one prompt can give a thousand different images.")}
      </p>

      <H2>{tx(t, "genHow_seedTitle", "The seed")}</H2>
      <p>
        {tx(t, "genHow_seedBody",
          "The random numbers of a computer come from a formula. It starts from one integer, the seed, and each result feeds the next one. The sequence looks random and passes statistical tests, but the same seed always gives the same sequence. So the seed is a short name for the whole starting noise: seed 42 means these 256 numbers, today and next year. Fix the model, the condition, the settings and the seed, and the image is fixed too.")}
      </p>
      <Callout type="tip" t={t}>
        {tx(t, "genHow_seedTip", "This is the most useful habit in the whole subject: to learn what a setting does, keep the seed and change only that setting. If the seed changes as well, you cannot tell which of the two changed the image. Large models on different graphics cards may still differ in tiny details, because their additions are rounded in a different order.")}
      </Callout>

      <H2>{tx(t, "genHow_famTitle", "Four ways to build a generator")}</H2>
      <p>
        {tx(t, "genHow_famBody",
          "Several kinds of network can learn to turn random numbers into images. They differ in the route they take.")}
      </p>
      <LessonTable
        headers={[tx(t, "genHow_tFam", "Family"), tx(t, "genHow_tHow", "How it makes an image"), tx(t, "genHow_tGood", "Strong point"), tx(t, "genHow_tBad", "Weak point")]}
        rows={[
          [tx(t, "genHow_f1", "Autoregressive"), tx(t, "genHow_f1a", "one piece at a time, each chosen from the pieces before it, as a language model writes words"), tx(t, "genHow_f1b", "the same machinery handles text and images"), tx(t, "genHow_f1c", "the pieces come one after the other, so large images take many steps")],
          [tx(t, "genHow_f2", "Variational autoencoder (VAE)"), tx(t, "genHow_f2a", "a decoder turns a short list of random numbers into the image at once"), tx(t, "genHow_f2b", "fast, with a compact space you can explore"), tx(t, "genHow_f2c", "alone, its images come out blurred")],
          [tx(t, "genHow_f3", "GAN"), tx(t, "genHow_f3a", "a generator learns to fool a second network, which learns to spot fakes"), tx(t, "genHow_f3b", "sharp images in one step"), tx(t, "genHow_f3c", "training is unstable, and it may learn only a few kinds of image")],
          [tx(t, "genHow_f4", "Diffusion"), tx(t, "genHow_f4a", "starts from pure noise and removes it over many steps"), tx(t, "genHow_f4b", "stable training, varied and detailed images, easy to steer with text"), tx(t, "genHow_f4c", "the network runs once or twice per step, so generation is slower")],
        ]}
      />
      <p>
        {tx(t, "genHow_famAfter",
          "This track follows diffusion, the method behind Stable Diffusion and the model in the figure. The families also mix: Stable Diffusion runs its diffusion inside the compact space of a VAE, as the third lesson shows.")}
      </p>

      <H2>{tx(t, "genHow_copyTitle", "Does it copy?")}</H2>
      <p>
        {tx(t, "genHow_copyBody",
          "The model in the figure has 83 072 parameters and saw about one million drawings while it trained, each made on the spot with a random position, size and tilt. It has no room to store them, and no image was shown twice. What it kept is what they have in common. Large models work the same way in general, with an important exception: an image that appears many times in the training data can be memorised, and researchers have recovered near copies of such images from Stable Diffusion. \"It never copies\" is therefore wrong, and so is \"it only pastes pieces together\". Where the training images came from, and who agreed to it, is a separate question that the third lesson returns to.")}
      </p>

      <KeyIdeas t={t} id="genHow" items={[
        "An image with n numbers is a point in a space with n axes. Images that look like something fill a tiny part of that space.",
        "A generative model turns random numbers into points from the regions where the training images live.",
        "The condition says what you want; the random numbers decide everything the condition leaves open.",
        "The seed names the starting noise. With everything else fixed, the same seed gives the same image.",
      ]} />

      <Related t={t} links={[
        { track: "GenerativeAI", id: "diffusion-models", title: tx(t, "genHow_rel1", "Diffusion Models, Explained Visually"), why: tx(t, "genHow_rel1b", "how the model moves a random point to a drawing, step by step.") },
        { track: "AI", id: "what-is-ai", title: tx(t, "genHow_rel2", "What Is AI? Learning from Data"), why: tx(t, "genHow_rel2b", "what training a model means, if this is your first lesson on the subject.") },
      ]} />
    </Article>
  );
}
