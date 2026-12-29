"use client";

// Generative AI 9: how the two small GPTs of the track were trained
// (scripts/models/llm_model.py) — the books and the split, the loss (cross-
// entropy) and perplexity measured live on any text, the real training curve
// with the text written at five moments, the first run that overfitted, the
// network and its parameters counted, the weight file, and the scale of GPT-2/3.
// Numbers quoted here come from public/models/llm-*.bin (tests/llm.test.ts).

import { CodeBlock, H2, H3, LessonTable } from "@/components/lesson/LessonComponents";
import { Equation } from "@/components/lesson/Tex";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { KeyIdeas, Article, Lead, Goals } from "@/components/lesson/Prose";
import { Related } from "@/components/lesson/Related";
import { SurpriseFigure } from "@/components/lesson/figures/genai/SurpriseFigure";
import { TrainingFigure } from "@/components/lesson/figures/genai/TrainingFigure";

const r = String.raw;

export function TrainALanguageModelContent({ t }: { t: TrackTranslations }) {
  return (
    <Article>
      <Lead>
        {tx(t, "genTrain_intro",
          "The two models of the last lessons started as 3.5 million random numbers. After 3,000 steps of training, 81 seconds on one RTX 4060 graphics card each, one writes like a confused Machado de Assis and the other like a confused Dr. Watson. This lesson follows that training: what the model is asked to do, how its progress is measured, what it wrote along the way, and the first attempt, which went wrong.")}
      </Lead>

      <Goals t={t} id="genTrain" items={[
        "Explain the training goal of a language model: give a high probability to the token that really comes next.",
        "Compute the loss and the perplexity of a text, and say what their values mean.",
        "Read a training curve and recognise when a model starts to memorise.",
        "Count the parameters of a small GPT, and compare its size with GPT-2 and GPT-3.",
      ]} />

      <H2>{tx(t, "genTrain_dataTitle", "Three books each")}</H2>
      <p>
        {tx(t, "genTrain_dataBody",
          "The Machado model read Dom Casmurro, Memórias Póstumas de Brás Cubas and Quincas Borba, in the first editions (1899, 1881 and 1891) as Project Gutenberg has them: 1,186,314 characters. The Sherlock model read The Adventures, The Memoirs and The Return of Sherlock Holmes: 1,677,615 characters. The training script removes the Gutenberg licence text, joins the lines of each paragraph and learns the 1,024 tokens from the books themselves, as the first lesson of this part described.")}
      </p>
      <p>
        {tx(t, "genTrain_split",
          "The last 5% of the text is set aside and never trained on. A model can do well on its training pages by remembering them; only text it has never seen tells whether it learned something that carries over. This is the validation set, and it is the only number that really counts.")}
      </p>

      <H2>{tx(t, "genTrain_lossTitle", "The goal: do not be surprised")}</H2>
      <p>
        {tx(t, "genTrain_lossBody",
          "Every position of a book is a small exam. The model reads the tokens up to that point and gives its probabilities for the next one; the book says which token really came. The model is scored by the probability it gave to that token: a high probability costs little, a low one costs a lot. The cost is −ln p, which is 0 when p = 1 and grows without limit as p approaches 0. Its mean over the text is the loss, also called the cross-entropy.")}
      </p>
      <Equation label={tx(t, "genTrain_eqLoss", "The loss of a language model")}
        where={[
          [r`L`, tx(t, "genTrain_wL", "the loss: the mean surprise, in nats (natural-log units)")],
          [r`N`, tx(t, "genTrain_wN", "how many tokens are scored")],
          [r`x_{i+1}`, tx(t, "genTrain_wX", "the token that really comes next in the text")],
          [r`x_1 \ldots x_i`, tx(t, "genTrain_wCtx", "the tokens before it, which the model reads")],
          [r`P`, tx(t, "genTrain_wP", "the probability the model gives, after its softmax")],
          [r`\ln`, tx(t, "genTrain_wLn", "the natural logarithm; −ln p is the surprise of one token")],
        ]}>
        {r`L = -\frac{1}{N} \sum_{i=1}^{N} \ln P(x_{i+1} \mid x_1 \ldots x_i)`}
      </Equation>
      <p>
        {tx(t, "genTrain_ppl",
          "A loss is hard to picture, so it is often given as a perplexity, e to the power of the loss. A perplexity of 20 means the model was as unsure, on average, as if it were choosing among 20 equally likely tokens. A model that knows nothing gives the same chance to all 1,024 tokens, so its loss is ln 1024 ≈ 6.93 and its perplexity 1,024. Training lowers both.")}
      </p>
      <Equation label={tx(t, "genTrain_eqPpl", "Perplexity")}
        where={[
          [r`\mathrm{PPL}`, tx(t, "genTrain_wPpl", "the perplexity: an effective number of choices per token")],
          [r`L`, tx(t, "genTrain_wL2", "the loss above, in nats")],
        ]}>
        {r`\mathrm{PPL} = e^{L}`}
      </Equation>
      <p>
        {tx(t, "genTrain_surpriseBody",
          "The figure computes both on any text you type. It is the same measurement that training uses, applied to your sentence.")}
      </p>
      <SurpriseFigure t={t} />
      <p>
        {tx(t, "genTrain_surpriseNumbers",
          "The first sentence of Dom Casmurro gets a perplexity of 13.2 from the Machado model; it is in its training pages, and it is Machado. The same words shuffled get 171: the words are known, but not in that order, so the model learned more than a list of words. A modern sentence about a mobile phone and an app gets 271, and the first line of A Scandal in Bohemia, in English, gets 2,364, worse than knowing nothing. The Sherlock model gives that English line 87, and the Portuguese one 1,554.")}
      </p>

      <H2>{tx(t, "genTrain_curveTitle", "The training, step by step")}</H2>
      <p>
        {tx(t, "genTrain_curveBody",
          "One step of training takes 48 passages of 129 tokens from random places in the books. The model reads the first 128 tokens of each passage and, at every position, gives its probabilities for the next one, so each passage holds 128 small exams. The loss over all of them is computed, backpropagation finds how each of the 3.5 million parameters should move to lower it, and the AdamW optimiser moves them a little. Then the next step takes 48 other passages.")}
      </p>
      <CodeBlock lang="python" filename="llm_model.py" t={t}>{`for step in range(3000):
    x, y = batch(train_ids, 48)             # 48 passages; y is x moved one token to the left
    scores = model(x)                       # 48 × 128 positions × 1,024 scores
    loss = F.cross_entropy(scores.flatten(0, 1), y.flatten())   # mean of −ln p
    opt.zero_grad()
    loss.backward()                         # how each parameter should move
    opt.step()                              # AdamW moves them a little`}</CodeBlock>
      <TrainingFigure t={t} />
      <p>
        {tx(t, "genTrain_stages",
          "Click the five moments and read what the model wrote. At step 0 it is a random mix of tokens. After 60 steps, out of 3,000, it has found the most common short words and the punctuation, and puts spaces in the right places. At 250 it writes lines of dialogue (with a dash in Portuguese, quotation marks in English) and short sentences that almost make sense. At 1,000 the Machado model has even learned the Roman numerals of the chapter titles, which it writes in a row, like a table of contents. At the end the names belong to the books, and the Machado model has Capitú and a seminary in the same paragraph, as in Dom Casmurro.")}
      </p>
      <p>
        {tx(t, "genTrain_curveNumbers",
          "The validation loss starts at 6.96 for Machado and 7.01 for Sherlock, close to the 6.93 of a model that knows nothing, and ends at 3.36 and 3.27: perplexities of 28.7 and 26.3.")}
      </p>

      <H3>{tx(t, "genTrain_overTitle", "The first attempt memorised")}</H3>
      <p>
        {tx(t, "genTrain_overBody",
          "The first training of the Machado model ran for 6,000 steps, with dropout 0.15. Its validation loss reached 3.43 around step 2,000 and then rose, to 3.67 at the end, while the loss on its training pages kept falling, to 2.22. After about two thousand steps the model had seen each part of the books many times, and it was getting better at those pages by remembering them, and worse at everything else. The script keeps the weights of the best validation step, so the model was still usable, but it had stopped learning at the moment its learning rate was still high.")}
      </p>
      <p>
        {tx(t, "genTrain_overFix",
          "The fix was to give it less time and more noise: 3,000 steps, so that the learning rate falls to its end value as the model reaches its best, and dropout 0.2, which switches off a random fifth of the activations at every step, so that no single path through the network can hold a phrase by itself. The validation loss went down to 3.36. Large models rarely have this problem, for the opposite reason: they are trained on so much text that they see most of it once.")}
      </p>

      <H2>{tx(t, "genTrain_netTitle", "The network, counted")}</H2>
      <p>
        {tx(t, "genTrain_netBody",
          "Both models are the same GPT: 4 transformer blocks, each with attention in 4 heads and a two-layer network, over vectors of 256 numbers. A table of 128 position vectors tells the model where each token is. The table of token vectors is used twice: at the input, to turn each token into a vector, and at the output, where the score of each token is the dot product of the last vector with that token's row.")}
      </p>
      <LessonTable
        headers={[tx(t, "genTrain_tPart", "Part"), tx(t, "genTrain_tShape", "Shape"), tx(t, "genTrain_tCount", "Parameters")]}
        rows={[
          [tx(t, "genTrain_p1", "token vectors (also the output)"), "1024 × 256", "262,144"],
          [tx(t, "genTrain_p2", "position vectors"), "128 × 256", "32,768"],
          [tx(t, "genTrain_p3", "attention: queries, keys, values"), "256 × 768 + 768", "197,376"],
          [tx(t, "genTrain_p4", "attention: output"), "256 × 256 + 256", "65,792"],
          [tx(t, "genTrain_p5", "network: first layer"), "256 × 1024 + 1024", "263,168"],
          [tx(t, "genTrain_p6", "network: second layer"), "1024 × 256 + 256", "262,400"],
          [tx(t, "genTrain_p7", "two layer norms"), "2 × (256 + 256)", "1,024"],
          [tx(t, "genTrain_p8", "one block: the five rows above"), "", "789,760"],
          [tx(t, "genTrain_p9", "four blocks, the tables and a final norm"), "4 × 789,760 + 262,144 + 32,768 + 512", "3,454,464"],
        ]}
      />
      <p>
        {tx(t, "genTrain_file",
          "Stored as 32-bit floats the weights would take 13.8 MB. The file the page downloads keeps each row of each matrix as 8-bit integers with one scale per row, which brings it to 3.6 MB. Our test compares the probabilities the page computes with those of the training script: they agree to within 0.1 percentage point.")}
      </p>

      <H2>{tx(t, "genTrain_scaleTitle", "The same recipe, larger")}</H2>
      <LessonTable
        headers={["", tx(t, "genTrain_tOurs", "This track"), "GPT-2 (2019)", "GPT-3 (2020)"]}
        rows={[
          [tx(t, "genTrain_s1", "Parameters"), "3.5 M", "1.5 B", "175 B"],
          [tx(t, "genTrain_s2", "Blocks"), "4", "48", "96"],
          [tx(t, "genTrain_s3", "Vector size"), "256", "1,600", "12,288"],
          [tx(t, "genTrain_s4", "Context"), "128", "1,024", "2,048"],
          [tx(t, "genTrain_s5", "Vocabulary"), "1,024", "50,257", "50,257"],
          [tx(t, "genTrain_s6", "Training text"), tx(t, "genTrain_s6a", "about 0.5 M tokens (3 books)"), tx(t, "genTrain_s6b", "40 GB of web pages"), tx(t, "genTrain_s6c", "300 B tokens")],
        ]}
      />
      <p>
        {tx(t, "genTrain_scaleAfter",
          "Nothing in the table is a new idea: more blocks, wider vectors, a longer context and, above all, far more text. The loop of the first lesson, the rules of the second and the loss of this one are the same. What changes with scale is what the probabilities contain. Predicting the next token of a physics book well requires some physics, and that is how a model trained only to continue texts ends up able to answer questions.")}
      </p>

      <KeyIdeas t={t} id="genTrain" items={[
        "A language model is trained to give a high probability to the token that really comes next; its loss is the mean of −ln p.",
        "Perplexity, e to the loss, is the number of equally likely choices the model is as unsure as.",
        "Only text the model never trained on shows what it learned; a training loss that falls alone means memorising.",
        "GPT-3 is this network with more blocks, wider vectors and vastly more text.",
      ]} />

      <Related t={t} links={[
        { track: "AI", id: "generalisation", title: tx(t, "genTrain_rel1", "Generalisation: Overfitting, Validation & Metrics"), why: tx(t, "genTrain_rel1b", "why the validation set is the number that counts.") },
        { track: "AI", id: "regularisation", title: tx(t, "genTrain_rel2", "Regularisation: Weight Decay, Dropout & Early Stopping"), why: tx(t, "genTrain_rel2b", "the dropout and weight decay used here.") },
        { track: "GenerativeAI", id: "build-a-diffusion-model", title: tx(t, "genTrain_rel3", "Build a Diffusion Model from Scratch"), why: tx(t, "genTrain_rel3b", "the same kind of training, for images.") },
      ]} />
    </Article>
  );
}
