"use client";

// Generative AI 7: composition. Two prompts of the laboratory that give the same
// images; two codes for a scene of two objects (a list of words, 8 numbers per
// object) in one network (Composition figure); why the list can never pass 100
// scenes in 256; the network counted; the judge, its results and its one mistake;
// what large models do with order and attention. The numbers are those of
// public/models/composition.bin (tests/composition.test.ts repeats them); the
// second training was scripts/models/composition_model.py run with NumPy 2.6.

import { Callout, CodeBlock, H2, H3, LessonTable } from "@/components/lesson/LessonComponents";
import { Equation } from "@/components/lesson/Tex";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { KeyIdeas, Article, Lead, Goals } from "@/components/lesson/Prose";
import { Related } from "@/components/lesson/Related";
import { CompositionFigure } from "@/components/lesson/figures/genai/CompositionFigure";

const r = String.raw;

export function AttributeBindingContent({ t }: { t: TrackTranslations }) {
  return (
    <Article>
      <Lead>
        {tx(t, "genBind_intro",
          "The moon is red and the star is blue. Now swap the colours. You have just read two different scenes. Did the network read them too? Giving each colour to the right object is called attribute binding, and image models of every size get it wrong. In this lesson you find the exact place where the information is lost, in a model small enough to see all of it.")}
      </Lead>

      <Goals t={t} id="genBind" items={[
        "Show with a fixed seed that two prompts are the same to a model.",
        "Write a scene of two objects as numbers in two ways, and say what each one loses.",
        "Calculate the best score a code allows, before blaming the network.",
        "Read an automatic evaluation with its limits.",
      ]} />

      <H2>{tx(t, "genBind_sameTitle", "Two sentences, one prompt")}</H2>
      <p>
        {tx(t, "genBind_sameBody",
          "Go back to the prompt laboratory and press its last two buttons: \"red moon left, blue star right\" and \"blue moon left, red star right\". The eight images do not change, not even by one pixel. The laboratory writes a prompt as a list of 15 numbers, one per word, with 1 for each word present. Both sentences turn on the same six: moon, star, red, blue, left and right. The network receives the same list and the same noise, and the program has no other source of chance, so it can only give the same image.")}
      </p>
      <p>
        {tx(t, "genBind_sameTwo",
          "That model has a second limitation, and it helps to keep the two apart. Every drawing it was trained on had a single object. Even with a perfect reading of the sentence, it would not know how to draw two. To study the first problem alone we need another model, trained on pictures with two objects.")}
      </p>

      <H2>{tx(t, "genBind_labTitle", "The experiment")}</H2>
      <p>
        {tx(t, "genBind_labBody",
          "The model below draws scenes with an object on the left and another on the right. The figure asks it for four images at once, always from the same noise. The columns are scene A and scene B, which is A with the colours swapped. The rows are two ways of writing the scene as numbers. At step 0 there is only noise. Make your prediction first, then press play.")}
      </p>
      <CompositionFigure t={t} />
      <p>
        {tx(t, "genBind_labAfter",
          "In the first row, A and B are identical at every step. In the second, the colours change places. The network is the same in both rows, with the same weights. Only the 16 numbers that describe the scene are different.")}
      </p>
      <p>
        {tx(t, "genBind_labControl",
          "Now press \"equal colours\". With two red objects the swap changes nothing, and the second row stops reacting as well. This is the control of the experiment: it shows that the difference in the second row came from the colours, and not from some accident of the figure.")}
      </p>

      <H2>{tx(t, "genBind_codeTitle", "Two codes for one scene")}</H2>
      <p>
        {tx(t, "genBind_codeBody",
          "There are four shapes (moon, star, heart, square) and four colours (red, blue, yellow, green). One object is a pair of numbers from 0 to 3, its shape and its colour. These two functions turn a pair of objects into the 16 numbers.")}
      </p>
      <CodeBlock lang="python" filename="codes.py" t={t}>{r`import numpy as np

def loose_words(left, right):          # everything in one list
    code = np.zeros(16)
    for shape, colour in (left, right):
        code[shape] = code[4 + colour] = 1
    return code

def by_object(left, right):            # 8 numbers per side
    code = np.zeros(16)
    for side, (shape, colour) in enumerate((left, right)):
        code[8 * side + shape] = code[8 * side + 4 + colour] = 1
    return code`}</CodeBlock>
      <LessonTable
        headers={[tx(t, "genBind_tScene", "Scene"), tx(t, "genBind_tLoose", "Loose words"), tx(t, "genBind_tObject", "By object")]}
        rows={[
          [tx(t, "genBind_a", "A: red moon, blue star"), "1100 1100 · 0000 0000", "1000 1000 · 0100 0100"],
          [tx(t, "genBind_b", "B: blue moon, red star"), "1100 1100 · 0000 0000", "1000 0100 · 0100 1000"],
        ]}
      />
      <p>
        {tx(t, "genBind_codeRead",
          "Each group of four is a set of shapes or of colours, in the order above. In the loose list, the moon turns on the first shape and the star the second, red the first colour and blue the second. No position says which colour goes with which shape. By object, the first eight numbers belong to the left and the last eight to the right, and the pairing is kept by the position.")}
      </p>
      <Callout type="warn" t={t}>
        {tx(t, "genBind_given",
          "The sides are given to this model. You choose them in the menus, and the program puts each object in its block. The network did not learn to read a sentence and discover who is on the left. That is a harder problem, and the end of the lesson returns to it.")}
      </Callout>

      <H2>{tx(t, "genBind_ceilTitle", "The best score a list allows")}</H2>
      <p>
        {tx(t, "genBind_ceilBody",
          "We asked for all the scenes, 4 · 4 on the left and 4 · 4 on the right, 256 in total, with four seeds each. With loose words, 360 of the 1,024 images had both shapes and both colours in the right place. That is 35.2 %, and it looks like a bad network. Before saying so, let us count how many different lists exist.")}
      </p>
      <Equation label={tx(t, "genBind_eqCount", "How many lists of loose words there are")}
        where={[
          [r`N`, tx(t, "genBind_wN", "the number of different lists")],
          [r`\binom{4}{2}`, tx(t, "genBind_wPairs", "the ways to choose 2 different shapes among 4, without order: 4 · 3 / 2 = 6. The same count holds for colours")],
          [r`4`, tx(t, "genBind_wSame", "the lists in which both objects have the same shape, or the same colour")],
        ]}>
        {r`N = \left[\binom{4}{2} + 4\right] \cdot \left[\binom{4}{2} + 4\right] = 10 \cdot 10 = 100`}
      </Equation>
      <p>
        {tx(t, "genBind_ceilWhy",
          "There are 256 scenes and only 100 lists. For one list and one seed the network gives one image, and one image can be right for only one of the scenes that share that list. So each seed can score at most 100 in 256, and four seeds at most 400 in 1,024, or 39.1 %. No network, however large, passes that with this code and this test. Ours reached 360 of the 400 that were possible. Most of what is missing was lost before the first step of diffusion.")}
      </p>
      <p>
        {tx(t, "genBind_ceilSeeds",
          "What does the network do when the list does not decide? The noise does. We asked for a red moon on the left and a blue star on the right with 200 seeds, in loose words:")}
      </p>
      <LessonTable
        headers={[tx(t, "genBind_tCame", "What came out"), tx(t, "genBind_tTimes", "Times in 200")]}
        rows={[
          [tx(t, "genBind_r1", "red moon + blue star (the request)"), "57"],
          [tx(t, "genBind_r2", "blue moon + red star"), "37"],
          [tx(t, "genBind_r3", "red star + blue moon"), "36"],
          [tx(t, "genBind_r4", "blue star + red moon"), "30"],
          [tx(t, "genBind_r5", "something else"), "40"],
        ]}
      />
      <p>
        {tx(t, "genBind_ceilRead",
          "The first four lines are the four scenes that the list describes equally well. The network was trained on all of them and draws all of them. With the code by object, the same 200 seeds gave the scene requested 200 times.")}
      </p>
      <H3>{tx(t, "genBind_moonsTitle", "How many moons?")}</H3>
      <p>
        {tx(t, "genBind_moonsBody",
          "Press \"two moons\", a red one and a blue one. The loose list has three ones: moon, red, blue. Writing 1 for a word that appears once or twice loses the count as well as the pairing. Before you open the strip in the second row, say how many ones it should have.")}
      </p>

      <H2>{tx(t, "genBind_netTitle", "The network")}</H2>
      <p>
        {tx(t, "genBind_netBody",
          "It is the program of the last lesson with larger numbers. The image has 24 × 12 pixels in three colours, 864 values. The input adds the 16 numbers of the scene and 2 for the time, 882 in all. Then come two hidden layers of 176 neurons and the 864 values of the clean image. It generates in 24 steps, without guidance.")}
      </p>
      <LessonTable
        headers={["", tx(t, "genBind_tLast", "Last lesson"), tx(t, "genBind_tThis", "This one")]}
        rows={[
          [tx(t, "genBind_n1", "Image"), "16 × 16, 1", "24 × 12, 3"],
          [tx(t, "genBind_n2", "Objects per image"), "1", "2"],
          [tx(t, "genBind_n3", "Condition"), tx(t, "genBind_n3a", "3 numbers"), tx(t, "genBind_n3b", "16 numbers")],
          [tx(t, "genBind_n4", "Layers"), "261 → 128 → 128 → 256", "882 → 176 → 176 → 864"],
          [tx(t, "genBind_n5", "Parameters"), "83 072", "339 488"],
        ]}
      />
      <p>
        {tx(t, "genBind_netCount",
          "The count: 882 · 176 + 176 = 155 408, then 176 · 176 + 176 = 31 152, then 176 · 864 + 864 = 152 928. The total is 339 488.")}
      </p>
      <p>
        {tx(t, "genBind_netTrain",
          "The training made 80 new pairs of drawings in each of 13,500 steps. In about 35 % of the examples the two blocks were merged into a loose list, and in the others each object kept its own. That is why one network answers to both codes, and why the comparison is fair: the first row is not a model that never saw a list.")}
      </p>
      <Equation label={tx(t, "genBind_eqDiff", "The difference shown in the figure")}
        where={[
          [r`d`, tx(t, "genBind_wD", "the difference between the images A and B at one step")],
          [r`A_i, B_i`, tx(t, "genBind_wAB", "the value number i of each image, before it is prepared for the screen")],
          [r`864`, tx(t, "genBind_w864", "how many values an image has: 24 · 12 pixels times 3 colours")],
        ]}>
        {r`d = \frac{1}{864} \sum_{i=1}^{864} \left| A_i - B_i \right|`}
      </Equation>
      <p>
        {tx(t, "genBind_diffRead",
          "It is an average of distances. If d is 0, every value is equal. A large d says that the images differ, and nothing about which one is better.")}
      </p>

      <H2>{tx(t, "genBind_judgeTitle", "Who says it is right?")}</H2>
      <p>
        {tx(t, "genBind_judgeBody",
          "Nobody looked at 2,048 images. A small program did, the judge of the figure. For the colour, it adds up the red, the green and the blue of one half and looks for the reference colour whose proportions are the most alike. For the shape, it compares how bright each pixel is with the average moon, star, heart and square. In both cases \"alike\" is the cosine similarity, which is 1 when two lists of numbers have the same proportions.")}
      </p>
      <LessonTable
        headers={[tx(t, "genBind_tCode", "Code"), tx(t, "genBind_tShapes", "Both shapes"), tx(t, "genBind_tColours", "Both colours"), tx(t, "genBind_tAll", "Whole scene")]}
        rows={[
          [tx(t, "genBind_j1", "Loose words"), "603 / 1024", "617 / 1024", "360 / 1024"],
          [tx(t, "genBind_j2", "By object"), "1024 / 1024", "1023 / 1024", "1023 / 1024"],
        ]}
      />
      <p>
        {tx(t, "genBind_judgeMiss",
          "One image is missing from the second row. Press \"the judge's mistake\": two squares, green on the left and yellow on the right. The judge reads the first as blue. Look at it before you agree. Its colour has a similarity of 0.972 with blue and 0.966 with green, almost a tie, and a judge that must always answer had to pick one.")}
      </p>
      <p>
        {tx(t, "genBind_judgeThird",
          "Suppose it could also answer \"ambiguous\" when the two best similarities are less than 0.02 apart. Of the 2,048 halves in the second row, only this one would get that answer. The next closest is 0.046 apart. We also trained the network a second time with the same program and a newer NumPy. The new one got all 1,024 right in the second row and 369 in the first. That mistake belonged to one training, while the ceiling of 400 belongs to the code.")}
      </p>
      <Callout type="warn" t={t}>
        {tx(t, "genBind_judgeLimits",
          "These scores have limits. All 256 combinations were in the training, so they say nothing about scenes the network never saw. The judge gives a class even to a smudge, and the same tests were used to choose this version of the model. To claim that a model generalises, you would have to keep some combinations out of the training and test only those.")}
      </Callout>

      <H2>{tx(t, "genBind_bigTitle", "And in the large models?")}</H2>
      <p>
        {tx(t, "genBind_bigBody",
          "Stable Diffusion does not use a list of words. CLIP gives one vector per token, and each vector depends on its position and on the words before it. The order arrives, so \"a red moon and a blue star\" and \"a blue moon and a red star\" give different images. The information is there, but nothing forces the network to use it well. Through cross-attention, each region of the image consults all the tokens, and the region of the star can also listen to \"red\". The result is a star with some red in it, or two objects of the same colour.")}
      </p>
      <p>
        {tx(t, "genBind_bigWork",
          "The problem is measured and studied. The first paper below tests colours, shapes and textures given to the right object separately from positions and counting, because a model can be good at one and bad at another. The second changes how cross-attention reads the sentence, using its grammar, without training the model again.")}
      </p>
      <ul className="list-disc space-y-2 pl-6">
        <li><a href="https://arxiv.org/abs/2307.06350" target="_blank" rel="noopener noreferrer">T2I-CompBench++</a></li>
        <li><a href="https://arxiv.org/abs/2212.05032" target="_blank" rel="noopener noreferrer">Training-Free Structured Diffusion Guidance for Compositional Text-to-Image Synthesis</a></li>
      </ul>
      <p>
        {tx(t, "genBind_bigUse",
          "When you use such a model, test the pair: write the prompt, swap the two colours, and compare on the same four seeds. If the images barely change, more adjectives will not help. Give the position by another route, such as a sketch in image-to-image, or make each object in its own step.")}
      </p>

      <H2>{tx(t, "genBind_expTitle", "Try it")}</H2>
      <ol className="list-decimal space-y-2 pl-6">
        <li>{tx(t, "genBind_x1", "Keep the first scene and move the seed. In the first row, find a seed that gives scene A and another that gives scene B. What chose between them?")}</li>
        <li>{tx(t, "genBind_x2", "Choose a red moon and a blue moon. Which scenes does the loose list confuse now? There are two, and the same calculation gives them a ceiling of one half.")}</li>
        <li>{tx(t, "genBind_x3", "Stop the second row at step 6, then at step 12. Which can you name first, the colour or the shape?")}</li>
        <li>{tx(t, "genBind_x4", "Write one sentence that says where the information was lost, and why the seed had to stay the same to prove it.")}</li>
      </ol>

      <KeyIdeas t={t} id="genBind" items={[
        "A network cannot tell apart two requests that reach it as the same numbers.",
        "A list of words keeps what is present, and loses which goes with which, where, and how many.",
        "Count what the code allows before judging the network: here the ceiling was 400 in 1,024, and it reached 360.",
        "An evaluator that must always answer will sometimes be wrong. Look at the cases it misses.",
      ]} />

      <Related t={t} links={[
        { track: "GenerativeAI", id: "prompt-engineering", title: tx(t, "genBind_rel1", "Prompt Engineering, with Experiments"), why: tx(t, "genBind_rel1b", "the laboratory where the two sentences give the same images.") },
        { track: "GenerativeAI", id: "stable-diffusion", title: tx(t, "genBind_rel2", "How Stable Diffusion Works"), why: tx(t, "genBind_rel2b", "CLIP and cross-attention, the route of the words in a large model.") },
        { track: "AI", id: "embeddings", title: tx(t, "genBind_rel3", "Embeddings: Words as Vectors"), why: tx(t, "genBind_rel3b", "a code for words that keeps more than their presence.") },
      ]} />
    </Article>
  );
}
