"use client";

// Generative AI 5: prompts as something to measure. The PromptLab figure is a
// real text-to-image model with 15 words; its experiments (words narrow the
// possibilities, "without red" gives red, negatives, contradictions, unseen
// pairs, unknown words, guidance) carry over to large models, with what differs.
// Every number here was measured with the figure's own model over 200 seeds
// (0–199, w = 2, unless said otherwise); tests/genai.test.ts repeats the main ones.

import { Callout, H2, H3, IC, LessonTable } from "@/components/lesson/LessonComponents";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { KeyIdeas, Article, Lead, Goals } from "@/components/lesson/Prose";
import { Related } from "@/components/lesson/Related";
import { PromptLabFigure } from "@/components/lesson/figures/genai/PromptLabFigure";

export function PromptEngineeringContent({ t }: { t: TrackTranslations }) {
  return (
    <Article>
      <Lead>
        {tx(t, "genPrompt_intro",
          "Advice about prompts is often a list of magic words. This lesson has a laboratory instead: a small text-to-image model that runs in your browser, with a vocabulary so short that you can test all of it. You change the text, the noise stays the same, and you see what each word does. Then we look at what is the same in Stable Diffusion and what is not.")}
      </Lead>

      <Goals t={t} id="genPrompt" items={[
        "Test a prompt with a fixed set of seeds instead of a single image.",
        "Explain why each added detail reduces the variety of the results.",
        "Explain why \"without red\" can produce red, and what to do instead.",
        "Write a prompt for a large model as a description, and improve it one change at a time.",
      ]} />

      <H2>{tx(t, "genPrompt_labTitle", "The laboratory")}</H2>
      <p>
        {tx(t, "genPrompt_labBody",
          "The model below learned from drawings with captions made of 15 words. Its text encoder is as simple as possible: 15 numbers, one for each word, 1 if the word is in the prompt and 0 if it is not. Everything else is what you already know: noise, a network that guesses the clean image, 24 steps and classifier-free guidance.")}
      </p>
      <PromptLabFigure t={t} />

      <H2>{tx(t, "genPrompt_narrowTitle", "Each word removes possibilities")}</H2>
      <p>
        {tx(t, "genPrompt_narrowBody",
          "Clear the prompt and look at the eight images. The model still draws, and it chooses the shape, the colour, the size and the place on its own. Now add one word at a time. To measure the effect, we generated 24 images for each prompt and calculated how much each pixel varies among them.")}
      </p>
      <LessonTable
        headers={[tx(t, "genPrompt_tPrompt", "Prompt"), tx(t, "genPrompt_tSpread", "Difference between images")]}
        rows={[
          [tx(t, "genPrompt_n0", "(empty)"), "0.133"],
          [tx(t, "genPrompt_n1", "a moon"), "0.120"],
          [tx(t, "genPrompt_n2", "a red moon"), "0.076"],
          [tx(t, "genPrompt_n3", "a small red moon"), "0.040"],
          [tx(t, "genPrompt_n4", "a big blue star at the top"), "0.018"],
        ]}
      />
      <p>
        {tx(t, "genPrompt_narrowAfter",
          "What you do not say, the noise decides. This gives a practical rule: write what matters to you and leave out what does not. If all your images come out too similar, take words away. If they are all over the place, say more.")}
      </p>

      <H2>{tx(t, "genPrompt_notTitle", "The model does not read \"without\"")}</H2>
      <p>
        {tx(t, "genPrompt_notBody",
          "Try \"a heart without red\". In our test, 199 of 200 images were red. With \"a heart\" alone, only 35 were. The word \"without\" is not in the vocabulary and disappears; \"red\" is, and turns red on. Asking for the absence of something named the very thing.")}
      </p>
      <p>
        {tx(t, "genPrompt_notNeg",
          "The tool for this is the negative prompt. Write \"a heart\" in the first field and \"red\" in the second, and only 6 of 200 come out red. With guidance 4, none do. The formula explains why.")}
      </p>
      <LessonTable
        headers={[tx(t, "genPrompt_tPos", "Prompt"), tx(t, "genPrompt_tNeg", "Negative"), "w", tx(t, "genPrompt_tRed", "Red images out of 200")]}
        rows={[
          [tx(t, "genPrompt_m1", "a heart"), "—", "2", "35"],
          [tx(t, "genPrompt_m2", "a heart without red"), "—", "2", "199"],
          [tx(t, "genPrompt_m3", "a heart"), tx(t, "genPrompt_mRed", "red"), "2", "6"],
          [tx(t, "genPrompt_m4", "a heart"), tx(t, "genPrompt_mRed", "red"), "4", "0"],
        ]}
      />
      <p>
        {tx(t, "genPrompt_notWhy",
          "In classifier-free guidance, each step starts from the answer to the negative prompt and moves away from it, towards the answer to the prompt. The result is pushed away from red. Look at the images with guidance 4, though: the greens and blues are harsher than any colour in the training drawings. Pushing away from something has a side effect too.")}
      </p>
      <p>
        {tx(t, "genPrompt_notBig",
          "Large models do have a vector for \"without\", but their captions seldom describe what is missing from an image, so negation is weak there as well. Prefer to say what is in its place: \"an empty street\" instead of \"a street without people\".")}
      </p>

      <H2>{tx(t, "genPrompt_oddTitle", "Requests it has never seen")}</H2>
      <p>
        {tx(t, "genPrompt_oddBody",
          "Every training drawing had one colour. Try \"a red and blue star\". You will not get a star that is half red and half blue. You get dull, broken shapes, and in 56 of our 200 tests almost nothing visible. The network averages answers that do not fit together.")}
      </p>
      <p>
        {tx(t, "genPrompt_oddPlace",
          "Now try \"a small red moon left top\". Each word is known, and the images still break. In training, a drawing could be on the left or at the top, never both. Knowing the words is not enough: the model needs to have seen combinations like the one you ask for. Large models have seen so many that they can often join two ideas, such as an avocado and an armchair. They fail in the same way when the combination is about relations, such as which object is on top of which, or which colour belongs to which object.")}
      </p>

      <p>
        {tx(t, "genPrompt_oddPair",
          "The last two buttons of the laboratory show that last case. \"Red moon left, blue star right\" and \"blue moon left, red star right\" are different scenes made of the same words. The model receives the same list for both, so the eight images are equal, pixel by pixel. A later lesson, \"What Colour Is the Moon?\", is about this.")}
      </p>

      <H3>{tx(t, "genPrompt_magicTitle", "Magic words")}</H3>
      <p>
        {tx(t, "genPrompt_magicBody",
          "\"A majestic cat, masterpiece, 8k\" gives exactly the same images as an empty prompt, because not one of those words is in the vocabulary. In a large model every word has some vector and changes something. Whether it helps depends on the captions the model learned from. \"Masterpiece\" has a strong effect in models trained on image sites that use it as a tag, and very little in others. Do not trust a list: test the word with and without, on the same seeds.")}
      </p>

      <H2>{tx(t, "genPrompt_bigTitle", "From the laboratory to a large model")}</H2>
      <LessonTable
        headers={["", tx(t, "genPrompt_tLab", "Laboratory"), tx(t, "genPrompt_tSd", "Stable Diffusion"), tx(t, "genPrompt_tSo", "So")]}
        rows={[
          [tx(t, "genPrompt_b1", "Vocabulary"), tx(t, "genPrompt_b1a", "15 words"), tx(t, "genPrompt_b1b", "tens of thousands of tokens"), tx(t, "genPrompt_b1c", "specific words work: \"lighthouse\" says more than \"building\"")],
          [tx(t, "genPrompt_b2", "Order"), tx(t, "genPrompt_b2a", "ignored"), tx(t, "genPrompt_b2b", "read, but loosely"), tx(t, "genPrompt_b2c", "put the subject first and keep each adjective beside its noun")],
          [tx(t, "genPrompt_b3", "Length"), tx(t, "genPrompt_b3a", "no limit"), tx(t, "genPrompt_b3b", "CLIP reads 77 tokens at a time"), tx(t, "genPrompt_b3c", "a long text dilutes itself; cut what makes no difference")],
          [tx(t, "genPrompt_b4", "Language"), tx(t, "genPrompt_b4a", "English and Portuguese, by a small dictionary"), tx(t, "genPrompt_b4b", "mostly English captions"), tx(t, "genPrompt_b4c", "write in English for these models")],
        ]}
      />
      <p>
        {tx(t, "genPrompt_newer",
          "Some newer models use larger text encoders that follow whole sentences better, and they ask for a paragraph instead of a list of words. The page of each model usually says how its captions were written. Imitating them is the best starting point, because the network learned to connect images with texts like those.")}
      </p>

      <H3>{tx(t, "genPrompt_orderTitle", "A prompt built in order")}</H3>
      <p>
        {tx(t, "genPrompt_orderBody",
          "Think of a caption that would describe the finished image to someone who cannot see it. These questions help. Skip the ones whose answer you do not mind leaving to chance.")}
      </p>
      <LessonTable
        headers={[tx(t, "genPrompt_tQ", "Question"), tx(t, "genPrompt_tEx", "Example")]}
        rows={[
          [tx(t, "genPrompt_q1", "What is it?"), "an old lighthouse"],
          [tx(t, "genPrompt_q2", "What is happening?"), "waves breaking on the rocks below"],
          [tx(t, "genPrompt_q3", "Where and when?"), "on a cliff, at dusk"],
          [tx(t, "genPrompt_q4", "From where do we see it?"), "wide shot, from below"],
          [tx(t, "genPrompt_q5", "What is the light like?"), "warm light from the lamp, dark blue sky"],
          [tx(t, "genPrompt_q6", "What is it made with?"), "oil painting, visible brush strokes"],
        ]}
      />
      <p>
        {tx(t, "genPrompt_weights", "ComfyUI also lets you change the weight of one part of the text:")}{" "}
        <IC>(dark blue sky:1.2)</IC>{" "}
        {tx(t, "genPrompt_weightsAfter", "makes it 1.2 times stronger, and a number below 1 makes it weaker. Stay between about 0.7 and 1.3, since larger values damage the image as too much cfg does.")}
      </p>

      <H2>{tx(t, "genPrompt_methodTitle", "A method that works anywhere")}</H2>
      <ol className="list-decimal space-y-2 pl-6">
        <li>{tx(t, "genPrompt_s1", "Fix four seeds. One image proves nothing: it may be luck.")}</li>
        <li>{tx(t, "genPrompt_s2", "Start with the subject alone and look at what the model does by itself.")}</li>
        <li>{tx(t, "genPrompt_s3", "Add or change one thing, and say beforehand what you expect to see.")}</li>
        <li>{tx(t, "genPrompt_s4", "Compare the four pairs. Keep the change only if it helped in most of them.")}</li>
        <li>{tx(t, "genPrompt_s5", "When the text is right, search for a good composition by changing the seed.")}</li>
        <li>{tx(t, "genPrompt_s6", "If the words cannot say it, stop writing. A pose or an exact position is easier to give with a sketch, through image-to-image.")}</li>
      </ol>
      <Callout type="warn" t={t}>
        {tx(t, "genPrompt_artists", "A prompt with the name of a living artist asks for an imitation of their work, which was probably used without their consent. Describe the qualities you are looking for instead: the medium, the palette, the period, the kind of line. You learn more, and the result is more yours.")}
      </Callout>

      <KeyIdeas t={t} id="genPrompt" items={[
        "A prompt narrows the possibilities, and the seed chooses among those that remain.",
        "Naming something calls it, even after \"without\". Use the negative prompt, or say what should be there.",
        "Known words in a combination the model never saw can still fail.",
        "Compare on the same seeds, one change at a time.",
      ]} />

      <Related t={t} links={[
        { track: "GenerativeAI", id: "stable-diffusion", title: tx(t, "genPrompt_rel1", "How Stable Diffusion Works"), why: tx(t, "genPrompt_rel1b", "the guidance formula behind the negative prompt.") },
        { track: "GenerativeAI", id: "attribute-binding", title: tx(t, "genPrompt_rel3", "What Colour Is the Moon? Attribute Binding"), why: tx(t, "genPrompt_rel3b", "why the two sentences with swapped colours give the same images.") },
        { track: "AI", id: "embeddings", title: tx(t, "genPrompt_rel2", "Embeddings: Words as Vectors"), why: tx(t, "genPrompt_rel2b", "how a word becomes numbers with a meaning.") },
      ]} />
    </Article>
  );
}
