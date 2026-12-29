"use client";

// Generative AI 7: how a language model writes — tokens, the probability of the
// next token (softmax), the generation loop, the lab with two small GPTs trained
// for this track (Machado de Assis / Sherlock Holmes, scripts/models/llm_model.py),
// the same ideas side by side with image diffusion, and the road to a chat assistant.
// Numbers quoted here come from public/models/llm-*.bin (tests/llm.test.ts).

import { Callout, CodeBlock, H2, H3, LessonTable } from "@/components/lesson/LessonComponents";
import { Equation } from "@/components/lesson/Tex";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { KeyIdeas, Article, Lead, Goals } from "@/components/lesson/Prose";
import { Related } from "@/components/lesson/Related";
import { NextTokenFigure } from "@/components/lesson/figures/genai/NextTokenFigure";
import { LlmLabFigure } from "@/components/lesson/figures/genai/LlmLabFigure";

const r = String.raw;

export function HowLlmsWriteContent({ t }: { t: TrackTranslations }) {
  return (
    <Article>
      <Lead>
        {tx(t, "genLlm_intro",
          "ChatGPT, Claude and Gemini write the way the small model on this page does: one piece of text at a time, each one chosen from a list of probabilities. The page has two such models, trained for this track: one read three novels by Machado de Assis, the other three Sherlock Holmes books. Each has 3.5 million parameters, a file of 3.6 MB, and runs in your browser while you watch. GPT-2 is about 430 times larger and GPT-3 about 50,000 times larger, and they do the same thing.")}
      </Lead>

      <Goals t={t} id="genLlm" items={[
        "Say what a token is and why a model reads tokens instead of letters.",
        "Explain what a language model computes: one probability for each possible next token.",
        "Describe the loop that turns those probabilities into a text.",
        "Compare text generation with image diffusion: where chance enters, what the seed fixes, what a step is.",
      ]} />

      <H2>{tx(t, "genLlm_tokTitle", "Text becomes tokens")}</H2>
      <p>
        {tx(t, "genLlm_tokBody",
          "A network works with numbers, so the text is first cut into pieces called tokens, and each token gets a number. Letters would make the texts very long, and whole words would need a vocabulary of hundreds of thousands, with nothing for a word never seen. The usual compromise is byte-pair encoding: start from the single characters and, again and again, join the pair that appears most often in the books into a new token. Our models stop at 1,024 tokens. Common words become one token (\" perguntou\", \" Sherlock\", \" understand\"), rare ones are spelled with several pieces, and nothing is ever unknown, since the single characters are still there.")}
      </p>
      <p>
        {tx(t, "genLlm_tokAfter",
          "Each token keeps the space before it, so \" disse\" and \"disse\" are different tokens. On average a token of the Machado model holds 2.7 characters, and one of the Sherlock model 2.9. Large models use vocabularies of 50,000 to 200,000 tokens built the same way from much more text.")}
      </p>

      <H2>{tx(t, "genLlm_nextTitle", "One question: what comes next?")}</H2>
      <p>
        {tx(t, "genLlm_nextBody",
          "A language model answers one question. Given a text, it gives every token of its vocabulary a probability of being the next one. Type below and watch the bars: they are the ten most likely continuations according to the model, and clicking one adds it to the text.")}
      </p>
      <NextTokenFigure t={t} />
      <p>
        {tx(t, "genLlm_nextNumbers",
          "After \"Capitú olhou para\" (Capitú looked at), the Machado model gives 34.1% to \" mim\" (me), 11.5% to \" o\", 11.3% to \" ella\" (her) and 8.5% to \" elle\" (him). After \"Holmes looked at\", the Sherlock model gives 21.9% to \" the\", 15.0% to \" me\" and 14.8% to \" his\". The model does not hold one answer. It holds a spread of possible ones, and this spread is what makes the same question give different texts.")}
      </p>
      <p>
        {tx(t, "genLlm_nextHow",
          "Inside, the network turns the text into one vector per token, and a stack of transformer layers lets each position gather information from the ones before it. That machinery is the subject of the AI track's lessons on attention and transformers. Here we only need its output: one number per token of the vocabulary, called a score or logit. The scores become probabilities through the softmax.")}
      </p>
      <Equation label={tx(t, "genLlm_eqSoftmax", "From scores to probabilities")}
        where={[
          [r`P(w \mid x_1 \ldots x_n)`, tx(t, "genLlm_wP", "the probability that token w comes next, after the text x₁ … xₙ")],
          [r`x_1 \ldots x_n`, tx(t, "genLlm_wX", "the tokens read so far (at most the last 128 for our models)")],
          [r`z_w`, tx(t, "genLlm_wZ", "the score the network gives to token w: any real number, higher means more likely")],
          [r`e`, tx(t, "genLlm_wE", "the number 2.718…; raising it to the score makes every value positive")],
          [r`V`, tx(t, "genLlm_wV", "the vocabulary: the sum runs over all 1,024 tokens, so the probabilities add up to 1")],
        ]}>
        {r`P(w \mid x_1 \ldots x_n) = \frac{e^{z_w}}{\sum_{j \in V} e^{z_j}}`}
      </Equation>

      <H2>{tx(t, "genLlm_loopTitle", "Writing is a loop")}</H2>
      <p>
        {tx(t, "genLlm_loopBody",
          "To write, the program asks for the probabilities, chooses one token, adds it to the end of the text and asks again. That is all. The model never plans a sentence; each token is chosen knowing only the text before it, and once chosen it is never changed. The rules for choosing (always the most likely, or a weighted roll of the dice) are not part of the network, and the next lesson is about them.")}
      </p>
      <CodeBlock lang="python" filename="generate.py" t={t}>{`ids = encode("Capitú")                 # the beginning, as token numbers
for _ in range(160):
    scores = model(ids[-128:])          # one score per token of the vocabulary
    p = softmax(scores / 0.8)           # probabilities (0.8 is the temperature)
    next_id = random_choice(p)          # a roll of the dice, weighted by p
    ids.append(next_id)                 # the text grows by one token
print(decode(ids))`}</CodeBlock>
      <p>
        {tx(t, "genLlm_loopCtx",
          "The ids[-128:] is the context window: our models read at most the last 128 tokens, about 350 characters. Whatever came before that is forgotten. Large models read hundreds of thousands of tokens, but the limit is still there.")}
      </p>

      <H2>{tx(t, "genLlm_labTitle", "The laboratory")}</H2>
      <p>
        {tx(t, "genLlm_labBody",
          "Here the loop runs in front of you. Each token appears coloured by the probability the model gave it, and every token can be opened.")}
      </p>
      <LlmLabFigure t={t} />
      <H3>{tx(t, "genLlm_tryTitle", "Things to try")}</H3>
      <ul className="list-disc space-y-2 pl-6">
        <li>{tx(t, "genLlm_try1", "Find a red token, a surprise, and open it. Choose the most likely candidate instead and watch the rest of the story change from that point on. Every text a model writes is one path among many, and a single roll decides which.")}</li>
        <li>{tx(t, "genLlm_try2", "Change only the seed. The model is the same and the rules are the same; only the rolls change, and so does the whole text.")}</li>
        <li>{tx(t, "genLlm_try3", "Open a token in the middle of a line of dialogue and switch to \"what it looked at\", then go through the layers one by one. See which ones stay on the last few tokens and which reach back to a name or to the dash that opened the line.")}</li>
        <li>{tx(t, "genLlm_try4", "Start the Machado model with a modern word, such as \"O celular\" (the mobile phone). It never saw one, and it carries on in nineteenth-century Rio de Janeiro anyway.")}</li>
      </ul>
      <p>
        {tx(t, "genLlm_spelling",
          "The Machado model writes \"elle\", \"cousa\" and \"tambem\" because its books are the first editions, from 1881 to 1899, in the spelling of the time. It has seen no other Portuguese. A model learns the texts it is given, spelling and errors included, and nothing else.")}
      </p>

      <H2>{tx(t, "genLlm_vsTitle", "Text and images: the same ideas")}</H2>
      <p>
        {tx(t, "genLlm_vsBody",
          "The first lessons of this track showed how a diffusion model makes an image. Both kinds of model learned a probability distribution from examples and draw new examples from it, with chance under the control of a seed. They differ in how the result is built.")}
      </p>
      <LessonTable
        headers={["", tx(t, "genLlm_tImage", "Image diffusion"), tx(t, "genLlm_tText", "Language model")]}
        rows={[
          [tx(t, "genLlm_r1", "Builds"), tx(t, "genLlm_r1a", "the whole image at once, sharper at each step"), tx(t, "genLlm_r1b", "the text from left to right, one token at a time")],
          [tx(t, "genLlm_r2", "A step is"), tx(t, "genLlm_r2a", "one pass of the network over all the pixels"), tx(t, "genLlm_r2b", "one pass of the network, for one more token")],
          [tx(t, "genLlm_r3", "Chance enters"), tx(t, "genLlm_r3a", "in the starting noise (and in some samplers, at each step)"), tx(t, "genLlm_r3b", "in every roll, once per token")],
          [tx(t, "genLlm_r4", "The seed fixes"), tx(t, "genLlm_r4a", "the noise"), tx(t, "genLlm_r4b", "the sequence of rolls")],
          [tx(t, "genLlm_r5", "The prompt"), tx(t, "genLlm_r5a", "a condition the network receives, strengthened by guidance"), tx(t, "genLlm_r5b", "the beginning of the text itself")],
          [tx(t, "genLlm_r6", "The network predicts"), tx(t, "genLlm_r6a", "the noise in the image, or the clean image under it"), tx(t, "genLlm_r6b", "the probabilities of the next token")],
          [tx(t, "genLlm_r7", "It cannot"), tx(t, "genLlm_r7a", "count fingers or spell well: it never sees the parts one by one"), tx(t, "genLlm_r7b", "go back and fix a token already written")],
        ]}
      />
      <p>
        {tx(t, "genLlm_vsAfter",
          "The two ideas also meet. Image models such as DALL·E 1 and Parti wrote images as a sequence of tokens with a language model, and there are diffusion models that generate text by removing noise from all its tokens at once.")}
      </p>

      <H2>{tx(t, "genLlm_chatTitle", "From this to a chat assistant")}</H2>
      <p>
        {tx(t, "genLlm_chatBody",
          "An assistant is this loop with three differences. The network is thousands of times larger and trained on a large part of the public internet, so it has seen almost every kind of text. It is then trained further on examples of conversations, and on which of two answers people preferred, so that it continues a text in the way a helpful assistant would. And the conversation is formatted as one long text, with markers for who is speaking, that the model continues. When it writes the marker that ends its turn, the program stops asking for tokens and shows you the answer.")}
      </p>
      <Callout type="warn" t={t}>
        {tx(t, "genLlm_facts", "A language model does not look facts up. It continues the text with what is likely, and a likely sentence can be false: a date that sounds right, a book that was never written. Large models are right much more often because they have seen far more text, but the mechanism is the one you just watched, which is why their answers need checking.")}
      </Callout>

      <KeyIdeas t={t} id="genLlm" items={[
        "A language model gives every token of its vocabulary a probability of being the next one.",
        "Text is written in a loop: probabilities, one choice, append, repeat. A chosen token is never changed.",
        "The model is the same at every run; the rules of the choice and the seed decide which text comes out.",
        "Diffusion refines a whole image in steps; a language model builds text one token at a time. Both draw new examples from what they learned.",
      ]} />

      <Related t={t} links={[
        { track: "AI", id: "transformers", title: tx(t, "genLlm_rel1", "Transformers & Large Language Models"), why: tx(t, "genLlm_rel1b", "what happens inside the network, layer by layer.") },
        { track: "AI", id: "attention", title: tx(t, "genLlm_rel2", "Attention"), why: tx(t, "genLlm_rel2b", "the weights the laboratory shows in blue.") },
        { track: "Math", id: "markov-chains", title: tx(t, "genLlm_rel3", "Markov Chains"), why: tx(t, "genLlm_rel3b", "the simplest model of the next word, which only looks at the last one.") },
      ]} />
    </Article>
  );
}
