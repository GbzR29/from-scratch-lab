"use client";

// Generative AI 8: the rules that turn a model's probabilities into one token —
// greedy choice and its loops, temperature (formula + worked numbers), top-k,
// top-p (nucleus), the order they are applied in, the seed, and starting points.
// Numbers quoted here come from public/models/llm-*.bin (tests/llm.test.ts).

import { H2, H3, LessonTable } from "@/components/lesson/LessonComponents";
import { Equation } from "@/components/lesson/Tex";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { KeyIdeas, Article, Lead, Goals } from "@/components/lesson/Prose";
import { Related } from "@/components/lesson/Related";
import { TemperatureFigure } from "@/components/lesson/figures/genai/TemperatureFigure";
import { SamplingFigure } from "@/components/lesson/figures/genai/SamplingFigure";
import { LlmLabFigure } from "@/components/lesson/figures/genai/LlmLabFigure";

const r = String.raw;

export function TemperatureTopKTopPContent({ t }: { t: TrackTranslations }) {
  return (
    <Article>
      <Lead>
        {tx(t, "genSamp_intro",
          "The network of a language model only gives probabilities. Which token is written is decided by a few lines of code after it, with settings that the APIs of large models expose under the same names: temperature, top-k and top-p. This lesson takes them one at a time on the two small models of the track, with real distributions, so you can see what each setting removes and why the defaults are what they are.")}
      </Lead>

      <Goals t={t} id="genSamp" items={[
        "Explain why always taking the most likely token makes a text repeat itself.",
        "Compute the effect of a temperature on a set of scores.",
        "Say what top-k and top-p cut, and when each one cuts too much or too little.",
        "Choose settings for a task, and test them with a fixed seed.",
      ]} />

      <H2>{tx(t, "genSamp_greedyTitle", "Always the most likely")}</H2>
      <p>
        {tx(t, "genSamp_greedyBody",
          "The simplest rule takes the token with the highest probability every time. It is called greedy decoding, and it seems the safest choice. Look at the left column below.")}
      </p>
      <TemperatureFigure t={t} />
      <p>
        {tx(t, "genSamp_greedyLoop",
          "At temperature 0 the Machado model soon writes \"não posso ser padre\" (I cannot be a priest) and then the same line again, and the Sherlock model gets stuck in \"the corner of the corner of the corner\". Once a phrase has been written, the same continuation becomes even more likely the next time, and the loop feeds itself. A text made only of likely tokens is also an unlikely text, since real writing is full of words that were not the obvious choice. The column on the right shows the opposite failure. At 1.5 the rare tokens come out too often, and the words break into pieces that do not exist.")}
      </p>

      <H2>{tx(t, "genSamp_tempTitle", "Temperature")}</H2>
      <p>
        {tx(t, "genSamp_tempBody",
          "Temperature divides every score by one number before the softmax. The name comes from physics, where the same formula (the Boltzmann distribution) gives the chance of each energy state of a system at a given temperature.")}
      </p>
      <Equation label={tx(t, "genSamp_eqTemp", "Softmax with temperature")}
        where={[
          [r`p_i`, tx(t, "genSamp_wP", "the probability of token i after the temperature")],
          [r`z_i`, tx(t, "genSamp_wZ", "the network's score for token i")],
          [r`T`, tx(t, "genSamp_wT", "the temperature, a positive number; T = 1 leaves the model's own probabilities")],
          [r`j`, tx(t, "genSamp_wJ", "runs over all the tokens of the vocabulary, so that the probabilities add up to 1")],
        ]}>
        {r`p_i = \frac{e^{z_i / T}}{\sum_j e^{z_j / T}}`}
      </Equation>
      <p>
        {tx(t, "genSamp_tempNumbers",
          "Take three tokens with scores 2, 1 and 0. At T = 1 they get 66.5%, 24.5% and 9.0%. At T = 0.5 the scores become 4, 2 and 0, and the probabilities 86.7%, 11.7% and 1.6%: the gap between the scores doubled, so the first token took almost everything. At T = 2 the scores become 1, 0.5 and 0, and the probabilities 50.6%, 30.7% and 18.6%. The order never changes; only how far apart the tokens are. As T approaches 0, the first token's share approaches 100%, so temperature 0 is the greedy rule (programs treat it as a special case, since dividing by 0 is not possible).")}
      </p>

      <H2>{tx(t, "genSamp_cutTitle", "Cutting the tail: top-k and top-p")}</H2>
      <p>
        {tx(t, "genSamp_cutBody",
          "With 1,024 tokens, each of the hundreds of unlikely ones has a tiny chance, but together they add up. After \"Capitú olhou para\", the 40 most likely tokens hold 95.6% of the probability, and the other 984 hold 4.4%: at temperature 1, in a text of 200 tokens, about nine would come from that tail, and many of them would be nonsense. The two rules below remove the tail before the roll. Whatever is left is divided by its sum, so that it adds up to 100% again.")}
      </p>
      <SamplingFigure t={t} />
      <H3>{tx(t, "genSamp_kTitle", "Top-k")}</H3>
      <p>
        {tx(t, "genSamp_kBody",
          "Top-k keeps the k most likely tokens and gives the others probability 0. It is simple, and it has one weakness: a fixed k fits some places and not others. After \"—Não sei, disse\" (\"I don't know,\" said), the model is sure it is a name or a pronoun, and 14 tokens already hold 90%. After \"Uma noite destas, vindo da cidade para o\" (One of these nights, coming from the city to the), almost any place could follow: the first token has only 3.8%, and 133 tokens are needed to reach 90%. A k of 40 lets odd tokens into the first case and cuts good ones in the second.")}
      </p>
      <H3>{tx(t, "genSamp_pTitle", "Top-p, the nucleus")}</H3>
      <p>
        {tx(t, "genSamp_pBody",
          "Top-p, proposed by Holtzman and colleagues in 2019 under the name nucleus sampling, keeps the most likely tokens until their probabilities add up to p. The number of tokens kept follows the model's own certainty: with p = 0.9, the Sherlock model keeps 5 tokens after '\"I don't know,\" said' and 88 after 'It was a dark'.")}
      </p>
      <Equation label={tx(t, "genSamp_eqTopP", "The nucleus")}
        where={[
          [r`V_p`, tx(t, "genSamp_wVp", "the set of tokens that stay in the roll")],
          [r`V`, tx(t, "genSamp_wV", "the whole vocabulary")],
          [r`p`, tx(t, "genSamp_wPp", "the setting: the share of probability to keep, between 0 and 1")],
          [r`P(w)`, tx(t, "genSamp_wPw", "the probability of token w, after the temperature")],
        ]}>
        {r`V_p = \text{the smallest } S \subseteq V \text{ with } \sum_{w \in S} P(w) \ge p`}
      </Equation>
      <p>
        {tx(t, "genSamp_order",
          "The figures of this track apply the rules in the most common order: temperature first, then top-k, then top-p on what is left, and the last cut is always divided by its sum. Since a temperature never changes the order of the tokens, it changes how many tokens top-p keeps, but not which ones come first. Settings can be combined, and they often are: a large k as a safety limit, and a top-p that does the real work.")}
      </p>

      <H2>{tx(t, "genSamp_seedTitle", "The seed, and how to test settings")}</H2>
      <p>
        {tx(t, "genSamp_seedBody",
          "The rolls come from a pseudo-random generator, and the seed is where its sequence starts. With the same model, text, settings and seed, the output is the same, token for token. This is what makes a comparison fair, exactly as with the seeds of image diffusion: keep the seed, change one setting, and every difference you see comes from that setting. One text proves nothing, so compare a few seeds. Many APIs accept a seed too, though large services do not always promise identical output, because their computations are spread over many machines.")}
      </p>
      <LlmLabFigure t={t} initial={{ temperature: 0, topK: 40, topP: 0.95 }} />
      <ul className="list-disc space-y-2 pl-6">
        <li>{tx(t, "genSamp_try1", "Start at temperature 0 and raise it slowly. Watch the point where the loops stop, and then the point where invented words start.")}</li>
        <li>{tx(t, "genSamp_try2", "Set the temperature to 1.5 and lower top-p to 0.5. Hot, but only among the likely tokens: the text stays readable.")}</li>
        <li>{tx(t, "genSamp_try3", "Set top-k to 1. Whatever the temperature, the text becomes the greedy one.")}</li>
        <li>{tx(t, "genSamp_try4", "Watch the mean surprise under the text. A higher temperature always raises it; it is a measure of how unexpected the text is to the model that wrote it.")}</li>
      </ul>

      <H2>{tx(t, "genSamp_recipeTitle", "Where to start")}</H2>
      <p>
        {tx(t, "genSamp_recipeBody",
          "There is no correct setting, only what suits a task. These are common starting points for large models. Test them on your own prompts.")}
      </p>
      <LessonTable
        headers={[tx(t, "genSamp_tTask", "Task"), tx(t, "genSamp_tSet", "Settings"), tx(t, "genSamp_tWhy", "Why")]}
        rows={[
          [tx(t, "genSamp_k1", "Extracting data, classifying, code"), "T = 0 … 0.3", tx(t, "genSamp_k1b", "there is one right answer, and variety only adds errors")],
          [tx(t, "genSamp_k2", "Conversation, explanations"), "T ≈ 0.7, top-p 0.9 … 0.95", tx(t, "genSamp_k2b", "natural wording without loops")],
          [tx(t, "genSamp_k3", "Ideas, fiction, names"), "T ≈ 1 … 1.2, top-p 0.95", tx(t, "genSamp_k3b", "more unusual choices, the tail still cut")],
          [tx(t, "genSamp_k4", "Many versions to choose from"), tx(t, "genSamp_k4a", "the same settings, several seeds"), tx(t, "genSamp_k4b", "variety from the seed, quality from the settings")],
        ]}
      />
      <p>
        {tx(t, "genSamp_recipeAfter",
          "Large models repeat themselves much less than ours at T = 0, because they have seen enough text to know when a phrase is over. Some APIs also offer a repetition penalty, which lowers the score of tokens already in the text. It treats the loop without curing it.")}
      </p>

      <KeyIdeas t={t} id="genSamp" items={[
        "Always taking the most likely token makes dull texts that loop.",
        "Temperature divides the scores: below 1 it sharpens the distribution, above 1 it flattens it, at 0 it is the greedy rule.",
        "Top-k keeps a fixed number of tokens; top-p keeps as many as the model's certainty asks for.",
        "With a fixed seed the same settings write the same text, which is how settings are compared.",
      ]} />

      <Related t={t} links={[
        { track: "GenerativeAI", id: "how-llms-write", title: tx(t, "genSamp_rel1", "How an LLM Writes Text"), why: tx(t, "genSamp_rel1b", "where the probabilities come from.") },
        { track: "GenerativeAI", id: "prompt-engineering", title: tx(t, "genSamp_rel2", "Prompt Engineering, with Experiments"), why: tx(t, "genSamp_rel2b", "fixed seeds and one change at a time, for images.") },
      ]} />
    </Article>
  );
}
