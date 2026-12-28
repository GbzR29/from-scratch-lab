"use client";

// Generative AI 2: diffusion — destroying an image is easy (NoiseMix figure,
// x_t = a·x + s·noise); what the network learns and its loss; why one guess is
// an average; the reverse step derived and worked by hand (Denoise figure);
// noise or clean image as the target; DDPM, DDIM, steps.

import { Callout, H2, H3, LessonTable } from "@/components/lesson/LessonComponents";
import { Equation } from "@/components/lesson/Tex";
import { Derivation } from "@/components/lesson/Derivation";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { KeyIdeas, Article, Lead, Goals } from "@/components/lesson/Prose";
import { Related } from "@/components/lesson/Related";
import { NoiseMixFigure } from "@/components/lesson/figures/genai/NoiseMixFigure";
import { DenoiseFigure } from "@/components/lesson/figures/genai/DenoiseFigure";

const r = String.raw;

export function DiffusionModelsContent({ t }: { t: TrackTranslations }) {
  return (
    <Article>
      <Lead>
        {tx(t, "genDiff_intro",
          "Turning a picture into noise is easy: keep adding random numbers until nothing is left. Turning noise into a picture sounds impossible. A diffusion model learns the second from the first. We destroy many images on purpose, in a way we control, and train a network to undo a little of the damage. Then we give it pure noise and let it undo damage that never happened.")}
      </Lead>

      <Goals t={t} id="genDiff" items={[
        "Mix an image with noise at any time t, using one formula.",
        "Say what the network receives, what it must answer and how its error is measured.",
        "Explain why a single guess from pure noise is a blur, and why many steps are not.",
        "Work out one step of the reverse process by hand.",
      ]} />

      <H2>{tx(t, "genDiff_fwdTitle", "Forward: from an image to noise")}</H2>
      <p>
        {tx(t, "genDiff_fwdBody",
          "Let time t run from 0, the clean image, to 1, pure noise. At each time, the noisy image is a mixture: some amount of the image plus some amount of noise. The noise has one random number per pixel, drawn from a normal distribution with mean 0 and variance 1. Most of those numbers fall between −2 and 2.")}
      </p>
      <Equation label={tx(t, "genDiff_eqFwd", "Forward diffusion")}
        where={[
          [r`x_t`, tx(t, "genDiff_wXt", "the noisy image at time t")],
          [r`x_0`, tx(t, "genDiff_wX0", "the clean image, at time 0")],
          [r`\varepsilon`, tx(t, "genDiff_wEps", "the noise: one random number per pixel, with mean 0 and variance 1")],
          [r`a_t`, tx(t, "genDiff_wA", "how much of the image is left: 1 at t = 0, 0 at t = 1")],
          [r`s_t`, tx(t, "genDiff_wS", "how much noise there is: 0 at t = 0, 1 at t = 1")],
        ]}>
        {r`x_t = a_t\, x_0 + s_t\, \varepsilon, \qquad a_t = \cos\!\left(\tfrac{\pi}{2} t\right), \quad s_t = \sin\!\left(\tfrac{\pi}{2} t\right)`}
      </Equation>
      <NoiseMixFigure t={t} />
      <p>
        {tx(t, "genDiff_fwdWhy",
          "The choice of cosine and sine is called the noise schedule. Other schedules exist, but this one is easy to check: cos² + sin² = 1. When two independent quantities are added, their variances add, each multiplied by the square of its factor. So if the image also had variance 1, the mixture would have variance a² + s² = 1 at every time, and the network would always receive numbers of the same size.")}
      </p>
      <p>
        {tx(t, "genDiff_fwdWorked",
          "Work one pixel. At t = 1/3 the angle is 30°, so a = 0.866 and s = 0.5. A white pixel, x₀ = 1, that receives the noise ε = −0.5 becomes 0.866 · 1 + 0.5 · (−0.5) = 0.616. One formula goes straight to any time t, so nobody has to add the noise bit by bit. Training uses that shortcut.")}
      </p>

      <H2>{tx(t, "genDiff_trainTitle", "What the network learns")}</H2>
      <p>
        {tx(t, "genDiff_trainBody",
          "Take a training image, choose a random time and random noise, and mix them. The network receives the mixture, the time and, if there is one, the condition, such as the class \"planet\". It must answer with the clean image. We know the right answer, because we made the mixture ourselves. The error is the mean of the squared differences over the pixels, and gradient descent lowers it, as in any other network.")}
      </p>
      <Equation label={tx(t, "genDiff_eqLoss", "The training loss")}
        where={[
          [r`L`, tx(t, "genDiff_wL", "the loss: the number that training makes small")],
          [r`\mathbb{E}`, tx(t, "genDiff_wE", "the average over many training images, times and noises, chosen at random")],
          [r`f_\theta`, tx(t, "genDiff_wF", "the network; θ stands for all of its weights")],
          [r`x_t`, tx(t, "genDiff_wXt2", "the noisy image it receives, made with the forward formula")],
          [r`t`, tx(t, "genDiff_wT", "the time, so the network knows how much noise to expect")],
          [r`c`, tx(t, "genDiff_wC", "the condition")],
          [r`x_0`, tx(t, "genDiff_wX02", "the right answer")],
          [r`\lVert\cdot\rVert^2`, tx(t, "genDiff_wNorm", "the sum of the squares over all pixels")],
        ]}>
        {r`L = \mathbb{E}\left[\, \lVert f_\theta(x_t,\, t,\, c) - x_0 \rVert^2 \,\right]`}
      </Equation>

      <H3>{tx(t, "genDiff_avgTitle", "Why one guess is a blur")}</H3>
      <p>
        {tx(t, "genDiff_avgBody",
          "At t = 1 the mixture holds no trace of the image. The network has to answer anyway. Suppose that a pixel is white in half of the planets and black in the other half. Answering 1 costs (1 − 1)² half of the time and (1 − 0)² the other half, 0.5 on average. Answering 0 costs the same. Answering 0.5 costs 0.25 every time, the lowest possible. The squared error rewards the average of all the answers that are still possible, and the average of many planets is a blurred planet.")}
      </p>
      <p>
        {tx(t, "genDiff_avgSteps",
          "The way out is to trust the blur only a little. Take a small step towards it and ask again. The new mixture has slightly less noise and slightly more shape, so fewer images are compatible with it, and the next average is sharper. After enough small steps only one image is left. Which one? The one that the starting noise happened to favour.")}
      </p>

      <H2>{tx(t, "genDiff_revTitle", "Reverse: from noise to an image")}</H2>
      <p>
        {tx(t, "genDiff_revBody",
          "One step goes from time t to an earlier time t′. The network gives its guess of the clean image. If that guess were right, what would the noise have to be? The forward formula answers, solved for ε. Then we mix the same two ingredients again, in the proportions of time t′.")}
      </p>
      <Derivation t={t} label={tx(t, "genDiff_derTitle", "One reverse step")}
        steps={[
          { tex: r`\hat{x}_0 = f_\theta(x_t, t, c)`, full: true, why: tx(t, "genDiff_der1", "ask the network which clean image it sees in the noisy one") },
          { tex: r`x_t = a_t\, \hat{x}_0 + s_t\, \hat{\varepsilon}`, full: true, why: tx(t, "genDiff_der2", "the forward formula, with the guess in the place of the real image") },
          { tex: r`\hat{\varepsilon} = \dfrac{x_t - a_t\, \hat{x}_0}{s_t}`, full: true, why: tx(t, "genDiff_der3", "solve it for the noise: subtract the image part, divide by s") },
          { tex: r`x_{t'} = a_{t'}\, \hat{x}_0 + s_{t'}\, \hat{\varepsilon}`, full: true, why: tx(t, "genDiff_der4", "mix the same image and the same noise again, with the amounts of the earlier time t′") },
        ]}
        where={[
          [r`\hat{x}_0`, tx(t, "genDiff_wHat", "the network's guess of the clean image; the hat marks a guess")],
          [r`\hat{\varepsilon}`, tx(t, "genDiff_wEhat", "the noise that goes with that guess")],
          [r`t'`, tx(t, "genDiff_wTp", "the next time, a little closer to 0")],
        ]} />
      <p>
        {tx(t, "genDiff_revWorked",
          "Continue with the same pixel, 0.616 at t = 1/3, and step to t′ = 1/6, where a = 0.966 and s = 0.259. Say the network guesses 0.9. The noise must then be (0.616 − 0.866 · 0.9) / 0.5 = −0.327. The new pixel is 0.966 · 0.9 + 0.259 · (−0.327) = 0.785. It moved from 0.616 towards 0.9, but did not jump there.")}
      </p>
      <DenoiseFigure t={t} />
      <p>
        {tx(t, "genDiff_revAfter",
          "Nothing in this loop is random except the first image, so one seed always ends in the same drawing. The last step goes to t′ = 0, where s = 0, and returns the network's last guess with no noise. The loop never divides by zero: the division uses s at the start of the step, which is greater than 0.")}
      </p>

      <H2>{tx(t, "genDiff_namesTitle", "The names you will meet")}</H2>
      <LessonTable
        headers={[tx(t, "genDiff_tName", "Name"), tx(t, "genDiff_tMeans", "What it means")]}
        rows={[
          ["DDPM", tx(t, "genDiff_n1", "Ho, Jain and Abbeel, 2020: the paper that made diffusion produce high quality images. It uses 1 000 time steps and adds a little fresh noise after each reverse step.")],
          ["DDIM", tx(t, "genDiff_n2", "Song, Meng and Ermon, 2020: the step without fresh noise, the one derived above. The authors report good samples 10 to 50 times faster than DDPM, because steps can be skipped.")],
          [tx(t, "genDiff_n3a", "Noise prediction"), tx(t, "genDiff_n3", "many networks, Stable Diffusion 1.5 among them, answer with ε instead of x₀. Either one gives the other through the forward formula, so the loop is the same.")],
          [tx(t, "genDiff_n4a", "Sampler"), tx(t, "genDiff_n4", "the rule used to go from t to t′. Euler, DPM++ and others are more careful ways to follow the same path in fewer steps.")],
          [tx(t, "genDiff_n5a", "Scheduler"), tx(t, "genDiff_n5", "the list of times that the steps visit. It decides where the small steps go: at the start, where the shape is settled, or at the end, where the detail is.")],
        ]}
      />
      <Callout type="warn" t={t}>
        {tx(t, "genDiff_moreSteps", "More steps do not always mean a better image. Each step makes the walk follow its path more closely, and after a certain number the result stops changing. In the figure, 8 and 24 steps are hard to tell apart. If an image is bad at 30 steps, 100 steps will usually give the same bad image, later.")}
      </Callout>

      <KeyIdeas t={t} id="genDiff" items={[
        "Forward diffusion mixes an image with noise: x_t = a·x₀ + s·ε. It needs no learning and reaches any time in one formula.",
        "The network learns to answer with the clean image, and is graded with the mean squared error.",
        "With a lot of noise, the best answer is the average of every image that is still possible: a blur.",
        "The reverse process takes a small step towards the guess and asks again, so the possibilities narrow down to one image.",
      ]} />

      <Related t={t} links={[
        { track: "GenerativeAI", id: "stable-diffusion", title: tx(t, "genDiff_rel1", "How Stable Diffusion Works"), why: tx(t, "genDiff_rel1b", "the same loop, steered by text and run in a compressed space.") },
        { track: "GenerativeAI", id: "build-a-diffusion-model", title: tx(t, "genDiff_rel2", "Build a Diffusion Model from Scratch"), why: tx(t, "genDiff_rel2b", "the program that trained the model in this figure, line by line.") },
        { track: "AI", id: "gradient-descent", title: tx(t, "genDiff_rel3", "Gradient Descent"), why: tx(t, "genDiff_rel3b", "how a loss becomes better weights.") },
      ]} />
    </Article>
  );
}
