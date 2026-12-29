"use client";

// Generative AI 10: a GPT in one Python file with NumPy — characters as tokens,
// the parameters counted, layer norm, causal attention, the MLP and the block,
// each with its backward pass written by hand; cross-entropy, a gradient check,
// training with Adam, writing; what to expect, opening the reader's gpt.bin
// (GptNumpyFigure), the download, experiments, the distance to the site's GPTs.
// The listings with filename={FILE}, joined, ARE projects/gpt-numpy/gpt.py
// (tests/projects.test.ts); the numbers of the runs are checked in tests/llm.test.ts.

import { Callout, CodeBlock, H2, H3, LessonTable } from "@/components/lesson/LessonComponents";
import { Equation } from "@/components/lesson/Tex";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { KeyIdeas, Article, Lead, Goals } from "@/components/lesson/Prose";
import { ProjectDownload } from "@/components/lesson/ProjectDownload";
import { Related } from "@/components/lesson/Related";
import { GptNumpyFigure } from "@/components/lesson/figures/genai/GptNumpyFigure";

const r = String.raw;
const FILE = "gpt.py";

export function BuildAGptContent({ t }: { t: TrackTranslations }) {
  return (
    <Article>
      <Lead>
        {tx(t, "genGpt_intro",
          "The models of the last three lessons were trained with PyTorch, which calculates every derivative by itself. In this lesson you write a GPT without that help: the same pieces, embeddings, attention, blocks and softmax, in one Python file of about 250 lines with NumPy as its only library, and the backward pass of each piece written by hand. It learns from one book, one character at a time, in about five minutes on an ordinary processor, and then writes in the style of that book.")}
      </Lead>

      <Goals t={t} id="genGpt" items={[
        "Write the forward pass of a GPT: embeddings, layer norm, causal attention, MLP and residual connections.",
        "Write the backward pass of each piece and check it against measured derivatives.",
        "Train it on a book and read what it writes as the loss falls.",
        "Open the model you trained in the figure on this page.",
      ]} />

      <H2>{tx(t, "genGpt_planTitle", "The plan")}</H2>
      <p>
        {tx(t, "genGpt_planBody",
          "You need Python 3, a terminal and an internet connection the first time, to download the book from Project Gutenberg. Make a folder, install NumPy and write the pieces below, in order, in a file called gpt.py. The complete file can also be downloaded at the end of the lesson. The lesson on building a diffusion model uses the same method on images; if you have done it, the training loop will look familiar.")}
      </p>
      <CodeBlock lang="bash" filename="terminal" t={t}>{`python -m pip install numpy
python gpt.py              # after the file is complete: Sherlock Holmes
python gpt.py machado      # or Dom Casmurro`}</CodeBlock>
      <CodeBlock lang="python" filename={FILE} t={t}>{r`"""A GPT from scratch: Python and NumPy, no other library.

    python -m pip install numpy
    python gpt.py              (learns from The Adventures of Sherlock Holmes)
    python gpt.py machado      (learns from Dom Casmurro)

It downloads the book once (book-sherlock.txt or book-machado.txt: put any
text of your own in that file and it learns from yours), trains for a few
minutes on the CPU, then writes sample.txt (text it wrote) and gpt.bin
(the trained network).
"""

import json
import struct
import sys
import urllib.request
from pathlib import Path

import numpy as np

BOOKS = {
    "sherlock": "https://www.gutenberg.org/cache/epub/1661/pg1661.txt",
    "machado": "https://www.gutenberg.org/cache/epub/55752/pg55752.txt",
}
CONTEXT = 64                   # characters the model sees at once
WIDTH = 96                     # numbers that stand for each character
HEADS = 4                      # attention heads in each block
LAYERS = 3                     # transformer blocks
rng = np.random.default_rng(42)`}</CodeBlock>
      <ul className="list-disc space-y-2 pl-6">
        <li>{tx(t, "genGpt_p1", "CONTEXT is the window: the model sees at most the last 64 characters when it chooses the next one.")}</li>
        <li>{tx(t, "genGpt_p2", "WIDTH is the size of the vectors that travel through the model. Each character becomes 96 numbers, and every layer reads and writes vectors of that size.")}</li>
        <li>{tx(t, "genGpt_p3", "HEADS and LAYERS are the number of attention heads in each block and the number of blocks, the two numbers you met in the lesson on attention.")}</li>
        <li>{tx(t, "genGpt_p4", "rng is the source of every random number, with the seed 42, so two runs on the same machine train the same model.")}</li>
      </ul>

      <H2>{tx(t, "genGpt_textTitle", "1. The text and the tokenizer")}</H2>
      <p>
        {tx(t, "genGpt_textBody",
          "The first time, load downloads the book and keeps it in book-sherlock.txt or book-machado.txt. Project Gutenberg puts a licence before and after every book, between lines that begin with *** START OF and *** END OF, so the program keeps only what is between them. It also joins the lines of each paragraph, which Gutenberg breaks at about 70 characters, so that a new line means a new paragraph.")}
      </p>
      <CodeBlock lang="python" filename={FILE} t={t}>{r`# ── 1. The text and the tokenizer: one token per character ───────────────────

def load(name):
    path = Path(f"book-{name}.txt")
    if not path.exists():
        raw = urllib.request.urlopen(BOOKS[name], timeout=60).read().decode("utf-8").replace("\r", "")
        book = raw.split("*** START OF", 1)[1].split("\n", 1)[1].split("*** END OF", 1)[0]
        paragraphs = [" ".join(p.split()) for p in book.split("\n\n")]   # one paragraph per line
        path.write_text("\n".join(p for p in paragraphs if p) + "\n", "utf-8")
    return path.read_text("utf-8")


def tokenizer(text):
    chars = sorted(set(text))                   # every character the text uses, once
    index = {c: i for i, c in enumerate(chars)}
    return chars, index`}</CodeBlock>
      <p>
        {tx(t, "genGpt_textTok",
          "The tokenizer is the simplest there is: every different character of the book is one token. The adventures of Sherlock Holmes use 88, letters, digits, punctuation and the curly quotes of the edition; Dom Casmurro uses 95, because of the accented letters. The models of the earlier lessons used 1,024 tokens made of whole syllables and words, which make texts shorter and the training more efficient. With characters the model must also learn to spell, and you will see it doing that.")}
      </p>
      <p>
        {tx(t, "genGpt_textOwn",
          "Because load only reads the file if it exists, any text can take the book's place. Save a text of your own as book-mine.txt and run python gpt.py mine. Give it at least a few hundred thousand characters: with less, the model memorises it.")}
      </p>

      <H2>{tx(t, "genGpt_paramsTitle", "2. The parameters")}</H2>
      <p>
        {tx(t, "genGpt_paramsBody",
          "Every number the training will adjust is in one dictionary, p, with a name for each matrix. The names of the matrices of a block begin with its number, so 0.qkv is the attention of the first block.")}
      </p>
      <CodeBlock lang="python" filename={FILE} t={t}>{r`# ── 2. The parameters: every number the training will adjust ─────────────────

def new_model(vocab):
    def normal(*shape, scale=0.02):
        return rng.normal(0, scale, shape).astype("f")

    deep = 0.02 / np.sqrt(2 * LAYERS)           # what adds into the residual stream starts smaller
    p = {"tok": normal(vocab, WIDTH), "pos": normal(CONTEXT, WIDTH)}
    for l in range(LAYERS):
        p[f"{l}.norm1"] = np.ones(WIDTH, "f")
        p[f"{l}.qkv"] = normal(WIDTH, 3 * WIDTH)
        p[f"{l}.mix"] = normal(WIDTH, WIDTH, scale=deep)
        p[f"{l}.norm2"] = np.ones(WIDTH, "f")
        p[f"{l}.up"] = normal(WIDTH, 4 * WIDTH)
        p[f"{l}.down"] = normal(4 * WIDTH, WIDTH, scale=deep)
    p["norm"] = np.ones(WIDTH, "f")
    p["out"] = normal(WIDTH, vocab)
    return p`}</CodeBlock>
      <LessonTable
        headers={[tx(t, "genGpt_tName", "Name"), tx(t, "genGpt_tShape", "Shape"), tx(t, "genGpt_tNumbers", "Numbers"), tx(t, "genGpt_tRole", "What it is")]}
        rows={[
          ["tok", "88 × 96", "8 448", tx(t, "genGpt_r1", "one vector for each character, the embedding table")],
          ["pos", "64 × 96", "6 144", tx(t, "genGpt_r2", "one vector for each position in the window")],
          ["norm1, norm2", "96", "96 + 96", tx(t, "genGpt_r3", "the gains of the two layer norms of a block")],
          ["qkv", "96 × 288", "27 648", tx(t, "genGpt_r4", "queries, keys and values, side by side")],
          ["mix", "96 × 96", "9 216", tx(t, "genGpt_r5", "mixes what the four heads found")],
          ["up, down", "96 × 384, 384 × 96", "36 864 + 36 864", tx(t, "genGpt_r6", "the MLP, four times wider in the middle")],
          [tx(t, "genGpt_r7a", "one block"), "", "110 784", tx(t, "genGpt_r7", "the five rows above")],
          ["norm, out", "96, 96 × 88", "96 + 8 448", tx(t, "genGpt_r8", "the last layer norm and the scores of the 88 characters")],
          [tx(t, "genGpt_r9a", "total"), "", "355 488", tx(t, "genGpt_r9", "with three blocks: 8 448 + 6 144 + 3 · 110 784 + 96 + 8 448")],
        ]}
      />
      <p>
        {tx(t, "genGpt_paramsInit",
          "The weights start as small random numbers, with a standard deviation of 0.02, and the gains start at 1. The two matrices that write into the residual stream, mix and down, start smaller still, 0.02 / √(2 · LAYERS). Each block adds its output to the stream twice, and without that the sum would grow with every block before training has even begun. The model has no biases: GPT-2 has them, many recent models leave them out, and without them the backward pass is shorter.")}
      </p>

      <H2>{tx(t, "genGpt_piecesTitle", "3. The pieces, each with its way back")}</H2>
      <p>
        {tx(t, "genGpt_piecesBody",
          "Here is the idea that makes the backward pass fit in a few lines. Each piece of the model returns two things: its output, and a function called back. Given the derivative of the loss with respect to the output, back adds the derivatives of the piece's own weights to grads and returns the derivative with respect to the input. To go back through the whole model, the program calls the back functions in reverse order, each one passing its result to the one before. That is the chain rule, one piece at a time, and it is what PyTorch does for you when you call loss.backward().")}
      </p>
      <CodeBlock lang="python" filename={FILE} t={t}>{r`# ── 3. The pieces: each returns its output and a function that, given the ────
#      gradient of that output, adds to the gradients of its weights and
#      returns the gradient of its input (the chain rule, one piece at a time)

def softmax(x):
    e = np.exp(x - x.max(-1, keepdims=True))
    return e / e.sum(-1, keepdims=True)


def linear(x, p, name, grads):
    w = p[name]
    rows = x.reshape(-1, x.shape[-1])           # one row per position: a single big product is faster

    def back(dy):
        drows = dy.reshape(-1, dy.shape[-1])
        grads[name] += rows.T @ drows
        return (drows @ w.T).reshape(x.shape)
    return (rows @ w).reshape(*x.shape[:-1], w.shape[1]), back


def norm(x, p, name, grads):
    """Layer norm: each row to mean 0 and spread 1, then times a learned gain."""
    g = p[name]
    inv = 1 / np.sqrt(x.var(-1, keepdims=True) + 1e-5)
    xhat = (x - x.mean(-1, keepdims=True)) * inv

    def back(dy):
        grads[name] += (dy * xhat).reshape(-1, WIDTH).sum(0)
        d = dy * g
        return inv * (d - d.mean(-1, keepdims=True) - xhat * (d * xhat).mean(-1, keepdims=True))
    return xhat * g, back`}</CodeBlock>
      <p>
        {tx(t, "genGpt_linear",
          "linear multiplies by a matrix. The way back has two answers. For the weights, each one is the input it multiplied times the derivative that came back to its output, summed over every position: rows.T @ drows. For the input, the derivative goes back through the same weights, transposed: drows @ w.T. rows lays the positions of all the texts in one long list, because NumPy is much faster at one large product than at sixteen small ones.")}
      </p>
      <Equation label={tx(t, "genGpt_eqNorm", "Layer norm")}
        where={[
          [r`x_j`, tx(t, "genGpt_wXj", "the 96 numbers of one position, j from 1 to 96")],
          [r`\mu`, tx(t, "genGpt_wMu", "their mean")],
          [r`\sigma^2`, tx(t, "genGpt_wSigma", "their variance, the mean of (x_j − μ)²")],
          [r`\varepsilon`, tx(t, "genGpt_wEps", "10⁻⁵, so that a row of equal numbers does not divide by zero")],
          [r`\hat{x}_j`, tx(t, "genGpt_wXhat", "the normalised number, xhat in the program")],
          [r`g_j`, tx(t, "genGpt_wG", "the learned gain, which starts at 1")],
        ]}>
        {r`\hat{x}_j = \frac{x_j - \mu}{\sqrt{\sigma^2 + \varepsilon}}, \qquad y_j = g_j\, \hat{x}_j`}
      </Equation>
      <p>
        {tx(t, "genGpt_normBack",
          "Layer norm keeps the numbers of each position at the same scale, whatever the blocks before it wrote. Its way back is the hardest line of the program. Moving one x_j changes the mean and the variance, which change every x̂ of the row, so the derivative of each input collects three parts: its own d_j, minus the mean of all the d, minus x̂_j times the mean of d · x̂. Here d is the derivative that came back, times the gain. inv is 1 / √(σ² + ε), the factor in front.")}
      </p>
      <Equation label={tx(t, "genGpt_eqNormBack", "Layer norm, the way back")}
        where={[
          [r`d_j`, tx(t, "genGpt_wD", "the derivative of the loss with respect to y_j, times g_j")],
          [r`\bar{d}`, tx(t, "genGpt_wDbar", "the mean of the 96 values d_j")],
          [r`\overline{d\hat{x}}`, tx(t, "genGpt_wDx", "the mean of the 96 products d_j x̂_j")],
        ]}>
        {r`\frac{\partial L}{\partial x_j} = \frac{1}{\sqrt{\sigma^2 + \varepsilon}} \left( d_j - \bar{d} - \hat{x}_j\, \overline{d\hat{x}} \right)`}
      </Equation>

      <H3>{tx(t, "genGpt_attTitle", "Attention")}</H3>
      <p>
        {tx(t, "genGpt_attBody",
          "Attention is where the positions talk to each other. One product gives each position a query, a key and a value of 96 numbers each, and np.split cuts them apart. Each is then cut into four heads of 24 numbers, which work in parallel. For every pair of positions the score is the query of one times the key of the other. The mask adds −∞ above the diagonal, so a position cannot look at the characters that come after it. Those are the characters it must learn to predict, and the model would simply copy them.")}
      </p>
      <CodeBlock lang="python" filename={FILE} t={t}>{r`MASK = np.triu(np.full((CONTEXT, CONTEXT), -np.inf, "f"), 1)   # -inf above the diagonal: no peeking ahead


def attention(x, p, l, grads):
    B, T, _ = x.shape
    size = WIDTH // HEADS
    qkv, back_qkv = linear(x, p, f"{l}.qkv", grads)
    q, k, v = (a.reshape(B, T, HEADS, size).transpose(0, 2, 1, 3) for a in np.split(qkv, 3, -1))
    weights = softmax(q @ k.transpose(0, 1, 3, 2) / np.sqrt(size) + MASK[:T, :T])
    heads = (weights @ v).transpose(0, 2, 1, 3).reshape(B, T, WIDTH)
    out, back_mix = linear(heads, p, f"{l}.mix", grads)

    def back(dy):
        dheads = back_mix(dy).reshape(B, T, HEADS, size).transpose(0, 2, 1, 3)
        dweights = dheads @ v.transpose(0, 1, 3, 2)
        dv = weights.transpose(0, 1, 3, 2) @ dheads
        dscores = weights * (dweights - (dweights * weights).sum(-1, keepdims=True)) / np.sqrt(size)
        dq, dk = dscores @ k, dscores.transpose(0, 1, 3, 2) @ q
        merge = lambda d: d.transpose(0, 2, 1, 3).reshape(B, T, WIDTH)
        return back_qkv(np.concatenate([merge(dq), merge(dk), merge(dv)], -1))
    return out, back`}</CodeBlock>
      <Equation label={tx(t, "genGpt_eqAtt", "Causal attention, one head")}
        where={[
          [r`Q, K, V`, tx(t, "genGpt_wQkv", "the queries, keys and values of the head, one row of 24 numbers per position")],
          [r`d`, tx(t, "genGpt_wDhead", "24, the size of a head. Dividing by √24 keeps the scores at a size where the softmax is not already all or nothing")],
          [r`M`, tx(t, "genGpt_wM", "the mask: 0 where position i may look at j (j ≤ i), −∞ where it may not, which the softmax turns into a weight of 0")],
          [r`A`, tx(t, "genGpt_wA", "the attention weights, weights in the program: each row is positive and adds up to 1")],
        ]}>
        {r`A = \operatorname{softmax}\!\left( \frac{Q K^{\mathsf{T}}}{\sqrt{d}} + M \right), \qquad \text{out} = A\, V`}
      </Equation>
      <p>
        {tx(t, "genGpt_attBack",
          "The way back retraces these steps. out = A V is a product, so dV is Aᵀ times the incoming derivative and dA is that derivative times Vᵀ. Then comes the softmax. Raising one score raises its weight and lowers all the others of the row, since they must still add up to 1, and that gives the formula below. The scores were Q Kᵀ / √d, a product again, so dQ is dS times K and dK is dSᵀ times Q. The three are put back side by side and go through linear, the product that made them.")}
      </p>
      <Equation label={tx(t, "genGpt_eqSoftBack", "The softmax, the way back")}
        where={[
          [r`a_j`, tx(t, "genGpt_wAj", "one weight of a row of A")],
          [r`s_j`, tx(t, "genGpt_wSj", "the score it came from")],
          [r`\textstyle\sum_i a_i \frac{\partial L}{\partial a_i}`, tx(t, "genGpt_wSum", "the same for the whole row: what the row as a whole was pushed to do, (dweights * weights).sum(-1) in the program")],
        ]}>
        {r`\frac{\partial L}{\partial s_j} = a_j \left( \frac{\partial L}{\partial a_j} - \sum_i a_i \frac{\partial L}{\partial a_i} \right)`}
      </Equation>

      <H3>{tx(t, "genGpt_blockTitle", "The MLP and the block")}</H3>
      <CodeBlock lang="python" filename={FILE} t={t}>{r`def mlp(x, p, l, grads):
    up, back_up = linear(x, p, f"{l}.up", grads)
    h = np.maximum(up, 0)
    out, back_down = linear(h, p, f"{l}.down", grads)
    return out, lambda dy: back_up(back_down(dy) * (up > 0))


def block(x, p, l, grads):
    h1, back_n1 = norm(x, p, f"{l}.norm1", grads)
    a, back_a = attention(h1, p, l, grads)
    x2 = x + a                                  # the residual stream: each piece adds to it
    h2, back_n2 = norm(x2, p, f"{l}.norm2", grads)
    m, back_m = mlp(h2, p, l, grads)

    def back(dy):
        dx2 = dy + back_n2(back_m(dy))
        return dx2 + back_n1(back_a(dx2))
    return x2 + m, back`}</CodeBlock>
      <p>
        {tx(t, "genGpt_mlp",
          "The MLP works on each position alone: it widens the 96 numbers to 384, sets the negative ones to zero and comes back to 96. Its way back goes through down, then through max(0, ·), whose slope is 1 where up was positive and 0 elsewhere, then through up. GPT-2 uses GELU instead of max(0, ·), a smooth version with the same shape; the earlier models of this track use it.")}
      </p>
      <p>
        {tx(t, "genGpt_block",
          "The block is the order of the pieces: layer norm, attention, add; layer norm, MLP, add. The additions are the residual stream: the vector of each position is passed along, and every piece adds something to it instead of replacing it. Look at the way back of x + f(x). The derivative reaches x twice, once directly and once through f, so it is dy plus what comes back through f. The direct part is never multiplied by any weight, and that is why deep stacks of blocks can be trained: the signal from the loss reaches the first block whole.")}
      </p>

      <H2>{tx(t, "genGpt_modelTitle", "4. The whole model and its loss")}</H2>
      <CodeBlock lang="python" filename={FILE} t={t}>{r`# ── 4. The whole model: characters in, a score for every next character out ──

def forward(p, ids, grads=None):
    B, T = ids.shape
    x = p["tok"][ids] + p["pos"][:T]
    backs = []
    for l in range(LAYERS):
        x, back = block(x, p, l, grads)
        backs.append(back)
    h, back_norm = norm(x, p, "norm", grads)
    logits, back_out = linear(h, p, "out", grads)

    def back(dlogits):
        dx = back_norm(back_out(dlogits))
        for b in reversed(backs):
            dx = b(dx)
        np.add.at(grads["tok"], ids, dx)        # each row of the table gets the gradient of where it was used
        grads["pos"][:T] += dx.sum(0)
    return logits, back`}</CodeBlock>
      <p>
        {tx(t, "genGpt_forward",
          "forward is the drawing of the lesson on transformers, as code. Each character id picks its row of tok and gets the row of its position added, the blocks run one after the other, and the last layer norm and out give 88 scores at every position: the scores of each character as the next one. Its back runs the pieces backwards. The last line of the embedding needs care: the same character appears many times in a batch, and np.add.at adds the derivatives of all its appearances into its row, where a plain assignment would keep only one.")}
      </p>
      <CodeBlock lang="python" filename={FILE} t={t}>{r`def loss_and_grads(p, ids, targets, learn=True):
    grads = {name: np.zeros_like(w) for name, w in p.items()} if learn else None
    logits, back = forward(p, ids, grads)
    probs = softmax(logits)
    B, T = ids.shape
    rows, cols = np.arange(B)[:, None], np.arange(T)
    loss = -np.log(probs[rows, cols, targets]).mean()    # cross-entropy: -ln p(the right character)
    if learn:
        dlogits = probs
        dlogits[rows, cols, targets] -= 1                 # its gradient: p minus 1 at the right character
        back(dlogits / (B * T))
    return loss, grads`}</CodeBlock>
      <Equation label={tx(t, "genGpt_eqLoss", "Cross-entropy and where its derivative starts")}
        where={[
          [r`N`, tx(t, "genGpt_wN", "the number of predictions in the batch: 16 texts × 64 positions = 1 024")],
          [r`y_n`, tx(t, "genGpt_wYn", "the character that really came next at prediction n, from targets")],
          [r`p_{n,i}`, tx(t, "genGpt_wPni", "the probability the model gave to character i there, the softmax of its scores z")],
          [r`[i = y_n]`, tx(t, "genGpt_wIv", "1 for the right character, 0 for the others")],
        ]}>
        {r`L = -\frac{1}{N} \sum_{n} \ln p_{n,\, y_n}, \qquad \frac{\partial L}{\partial z_{n,i}} = \frac{p_{n,i} - [i = y_n]}{N}`}
      </Equation>
      <p>
        {tx(t, "genGpt_loss",
          "The loss is the one of the lesson on training a language model: minus the logarithm of the probability of the right character, averaged. The softmax and the logarithm together have a derivative that is surprisingly simple: the probabilities themselves, with 1 subtracted at the right character. A model that gave 0.7 to the right character gets −0.3 there, a push upwards, and every wrong character gets its own probability, a push downwards. Those two lines of the program are where the whole way back begins.")}
      </p>

      <H3>{tx(t, "genGpt_checkTitle", "Check the derivatives before you train")}</H3>
      <p>
        {tx(t, "genGpt_checkBody",
          "One wrong sign in a back function does not make the program fail. The model just learns badly, and you will not know why. So before training, measure. Move one weight up by a tiny ε, then down, and compute the loss each time: the difference divided by 2ε is the derivative, measured without any formula. This short program, in the same folder, compares that with what the back functions say. It uses float64 numbers, because with float32 the difference of two close losses loses most of its digits.")}
      </p>
      <CodeBlock lang="python" filename="check.py" t={t}>{r`import gpt

p = {name: w.astype("d") for name, w in gpt.new_model(20).items()}   # float64, for exact differences
ids, targets = gpt.rng.integers(0, 20, (2, 2, 9))                     # 2 texts of 9 made-up characters
loss, grads = gpt.loss_and_grads(p, ids, targets)
for name in ["tok", "0.qkv", "0.norm2", "2.down", "out"]:
    i = (ids[0, 0],) + (0,) * (p[name].ndim - 1) if name == "tok" else (0,) * p[name].ndim
    old, e = p[name][i], 1e-5
    p[name][i] = old + e
    up = gpt.loss_and_grads(p, ids, targets, learn=False)[0]
    p[name][i] = old - e
    down = gpt.loss_and_grads(p, ids, targets, learn=False)[0]
    p[name][i] = old
    print(f"{name:8s} by hand {grads[name][i]:+.9f}   measured {(up - down) / (2 * e):+.9f}")`}</CodeBlock>
      <CodeBlock lang="text" filename={tx(t, "genGpt_output", "output")} t={t}>{`tok      by hand +0.029168673   measured +0.029168673
0.qkv    by hand -0.000053699   measured -0.000053699
0.norm2  by hand -0.004617004   measured -0.004617004
2.down   by hand -0.006879772   measured -0.006879772
out      by hand -0.002493116   measured -0.002493116`}</CodeBlock>
      <p>
        {tx(t, "genGpt_checkResult",
          "The two columns agree to nine decimal places. When this lesson was written, a check over every kind of weight found a largest relative difference of 3 · 10⁻⁷. If you change a back function and one line disagrees, the bug is in the piece that weight belongs to.")}
      </p>

      <H2>{tx(t, "genGpt_trainTitle", "5. The training")}</H2>
      <CodeBlock lang="python" filename={FILE} t={t}>{r`# ── 5. Training: show it pieces of the book, correct it a little each time ──

def batch(data, size=16):
    starts = rng.integers(0, len(data) - CONTEXT - 1, size)
    ids = np.stack([data[s:s + CONTEXT] for s in starts])
    return ids, np.stack([data[s + 1:s + CONTEXT + 1] for s in starts])   # targets: one character later


def train(p, data, steps=3000):
    cut = int(len(data) * 0.9)
    seen, unseen = data[:cut], data[cut:]       # the last tenth of the book is never trained on
    m = {name: np.zeros_like(w) for name, w in p.items()}
    v = {name: np.zeros_like(w) for name, w in p.items()}
    log = []
    for k in range(1, steps + 1):
        loss, grads = loss_and_grads(p, *batch(seen))
        size = np.sqrt(sum((g * g).sum() for g in grads.values()))
        clip = min(1, 1 / size)                 # a step never longer than 1, even after a bad batch
        rate = 0.003 * min(1, k / 100) * (1 - 0.9 * k / steps)   # warm up, then slow down

        # Adam: each weight moves by its average gradient over its typical size
        for name, g in grads.items():
            g = g * clip
            m[name] = 0.9 * m[name] + 0.1 * g
            v[name] = 0.99 * v[name] + 0.01 * g * g
            p[name] -= rate * (m[name] / (1 - 0.9 ** k)) / (np.sqrt(v[name] / (1 - 0.99 ** k)) + 1e-8)

        if k == 1 or k % 250 == 0:
            held = np.mean([loss_and_grads(p, *batch(unseen), learn=False)[0] for _ in range(4)])
            log.append([k, round(float(loss), 4), round(float(held), 4)])
            print(f"step {k:5d}   loss {loss:.3f}   on unseen text {held:.3f}")
    return log`}</CodeBlock>
      <ul className="list-disc space-y-2 pl-6">
        <li>{tx(t, "genGpt_t1", "batch takes 16 random pieces of 64 characters. The targets are the same pieces moved one character to the right, so every position of every piece is one question: what comes after this?")}</li>
        <li>{tx(t, "genGpt_t2", "The last tenth of the book is never used for training. Every 250 steps the program measures the loss there too, on text the model has never seen. When the two numbers drift apart, the model is memorising.")}</li>
        <li>{tx(t, "genGpt_t3", "size is the length of the whole gradient, all 355 488 derivatives taken as one vector. If it is longer than 1, clip shortens it to 1. One strange batch can then never throw the weights far away.")}</li>
        <li>{tx(t, "genGpt_t4", "The learning rate rises from 0 to 0.003 over the first 100 steps, while Adam's averages are still unreliable, and then falls in a straight line to a tenth of that.")}</li>
        <li>{tx(t, "genGpt_t5", "The update is Adam, explained term by term in the lesson on building a diffusion model. The only change is 0.99 in place of 0.999 for the average of g², which forgets faster, because the training is short.")}</li>
      </ul>

      <H2>{tx(t, "genGpt_writeTitle", "6. Writing, and saving")}</H2>
      <CodeBlock lang="python" filename={FILE} t={t}>{r`# ── 6. Writing: one character at a time, each drawn from its probabilities ───

def write(p, chars, start, count, temperature=0.8):
    index = {c: i for i, c in enumerate(chars)}
    ids = [index[c] for c in start if c in index]
    for _ in range(count):
        logits, _ = forward(p, np.array([ids[-CONTEXT:]]))
        probs = softmax(logits[0, -1].astype("d") / temperature)
        ids.append(rng.choice(len(chars), p=probs))
    return "".join(chars[i] for i in ids)`}</CodeBlock>
      <p>
        {tx(t, "genGpt_write",
          "write is the generation loop of the lesson on how an LLM writes. The model reads the last 64 characters, the scores of the last position are divided by the temperature and go through the softmax, and rng.choice draws the next character with those probabilities. The model computes all 64 positions again for each character. The big models keep the keys and values of earlier positions, the cache of that lesson, but at this size the repetition costs little.")}
      </p>
      <CodeBlock lang="python" filename={FILE} t={t}>{r`def save(path, p, chars, log):
    """A header in JSON (the characters, the sizes, the training log), then every weight as float32."""
    head = json.dumps({"chars": "".join(chars), "context": CONTEXT, "width": WIDTH, "heads": HEADS,
                       "layers": LAYERS, "names": list(p), "log": log}, ensure_ascii=False).encode()
    with open(path, "wb") as f:
        f.write(struct.pack("<I", len(head)) + head)
        for w in p.values():
            f.write(w.astype("<f4").tobytes())


if __name__ == "__main__":
    name = sys.argv[1] if len(sys.argv) > 1 else "sherlock"
    text = load(name)
    chars, index = tokenizer(text)
    data = np.array([index[c] for c in text])
    model = new_model(len(chars))
    print(f"{len(text):,} characters, {len(chars)} different; {sum(w.size for w in model.values()):,} parameters")
    log = train(model, data)
    save("gpt.bin", model, chars, log)
    start = {"sherlock": "Holmes", "machado": "Capitú"}.get(name, "\n")
    Path("sample.txt").write_text(write(model, chars, start, 1000), "utf-8")
    print("done: open sample.txt")`}</CodeBlock>
      <p>
        {tx(t, "genGpt_save",
          "gpt.bin starts with 4 bytes holding the length of a header in JSON: the characters, the sizes, the names of the weights and the training log. Then come all the weights, as 32-bit numbers, in the order of the names. With the header, any program can read the file without knowing the sizes in advance. The figure below is one such program.")}
      </p>

      <H2>{tx(t, "genGpt_runTitle", "Run it")}</H2>
      <p>
        {tx(t, "genGpt_runBody",
          "On the computer where this lesson was written, the 3 000 steps took 6.6 minutes for Sherlock Holmes and 4.3 for Dom Casmurro. The first line of the log is the best test that everything is connected. It reads 4.505 for Sherlock, and ln 88 = 4.477 is the loss of a model that gives the same probability to all 88 characters, so the new model knows nothing yet, as it should. After 250 steps the loss on unseen text is 2.28, after 1 000 it is 1.72, and at the end 1.465. Its perplexity, e^1.465 ≈ 4.3, says the model now hesitates, on average, as if between four characters instead of 88.")}
      </p>
      <CodeBlock lang="text" filename={tx(t, "genGpt_output", "output")} t={t}>{`559,214 characters, 88 different; 355,488 parameters
step     1   loss 4.505   on unseen text 4.454
step   250   loss 2.372   on unseen text 2.282
step   500   loss 1.991   on unseen text 1.958
step   750   loss 1.869   on unseen text 1.784
step  1000   loss 1.764   on unseen text 1.721
step  1250   loss 1.633   on unseen text 1.622
step  1500   loss 1.628   on unseen text 1.671
step  1750   loss 1.555   on unseen text 1.598
step  2000   loss 1.524   on unseen text 1.594
step  2250   loss 1.395   on unseen text 1.488
step  2500   loss 1.416   on unseen text 1.495
step  2750   loss 1.353   on unseen text 1.470
step  3000   loss 1.328   on unseen text 1.465
done: open sample.txt`}</CodeBlock>
      <p>
        {tx(t, "genGpt_runSample",
          "The text in sample.txt is not good English, and it is worth reading closely to see what the model did learn. Words are separated by spaces, sentences end with a full stop and begin with a capital, dialogue opens and closes with quotation marks, and most short words are real: the, and, have, house, Holmes. Long words are often invented but sound right, like secrection or unlimination. After Sherlock Holme it gives 99.3 % to s, and after Holmes looked at it gives 29 % to t, the start of the. On Dom Casmurro the model writes Capitú, Bentinho and Justina, and even the old spelling of the edition, aquelle and aggregado. Your numbers may differ slightly, since another version of NumPy or another processor can round some numbers differently.")}
      </p>
      <p>
        {tx(t, "genGpt_runOwn",
          "Open your gpt.bin in this figure to see your own model write. The figure begins with the copies trained for this page, by the same program, from the same books.")}
      </p>
      <GptNumpyFigure t={t} />

      <H3>{tx(t, "genGpt_projTitle", "The whole program, ready to run")}</H3>
      <p>
        {tx(t, "genGpt_projBody",
          "The folder has gpt.py, exactly as above, and instructions in English and Portuguese. check.py is not inside: it is the short program of the derivatives, above.")}
      </p>
      <ProjectDownload name="gpt-numpy" t={t} />

      <H2>{tx(t, "genGpt_expTitle", "Now break it")}</H2>
      <LessonTable
        headers={[tx(t, "genGpt_tChange", "Change"), tx(t, "genGpt_tLook", "What to look for")]}
        rows={[
          [tx(t, "genGpt_x1", "train(p, data, steps=300)"), tx(t, "genGpt_x1b", "spaces and short words come first; spelling comes much later")],
          [tx(t, "genGpt_x2", "+ MASK[:T, :T] removed"), tx(t, "genGpt_x2b", "in a run while this lesson was written, the loss on unseen text was 0.07 after 250 steps, and the model wrote Holmesolmeolelme and then only l. It learned to copy the next character, which it cannot see when it writes")],
          [tx(t, "genGpt_x3", "HEADS = 1, or LAYERS = 1"), tx(t, "genGpt_x3b", "how much of the final loss each one was worth")],
          [tx(t, "genGpt_x4", "the two + in block turned into plain assignments"), tx(t, "genGpt_x4b", "without the residual stream the derivatives must cross every piece: after 250 steps the loss on unseen text was 3.04, against 2.25 with it")],
          [tx(t, "genGpt_x5", "write(…, temperature=0.3) and 1.5"), tx(t, "genGpt_x5b", "the loops and the nonsense of the lesson on temperature, now one character at a time")],
          [tx(t, "genGpt_x6", "book-mine.txt with a text of yours"), tx(t, "genGpt_x6b", "python gpt.py mine. Poems, code and song lyrics all work; it needs a few hundred thousand characters")],
        ]}
      />
      <Callout type="info" t={t}>
        {tx(t, "genGpt_figWarn", "The figure reads any gpt.bin this program writes, also with other sizes for WIDTH, HEADS, LAYERS or CONTEXT, because the header says what they are. If you change the pieces themselves, such as a GELU in place of max(0, ·), the figure still runs the old pieces and will write badly.")}
      </Callout>

      <H2>{tx(t, "genGpt_nextTitle", "From here to the models of this track")}</H2>
      <LessonTable
        headers={["", tx(t, "genGpt_tOurs", "This program"), tx(t, "genGpt_tSite", "The GPTs of the earlier lessons"), "GPT-2 small"]}
        rows={[
          [tx(t, "genGpt_c1", "Tokens"), tx(t, "genGpt_c1a", "88 characters"), tx(t, "genGpt_c1b", "1 024 pieces of words"), tx(t, "genGpt_c1c", "50 257 pieces of words")],
          [tx(t, "genGpt_c2", "Window"), "64", "128", "1 024"],
          [tx(t, "genGpt_c3", "Width, heads, blocks"), "96, 4, 3", "256, 4, 4", "768, 12, 12"],
          [tx(t, "genGpt_c4", "Parameters"), "355 488", "3 454 464", tx(t, "genGpt_c4c", "about 124 million")],
          [tx(t, "genGpt_c5", "In the MLP"), "max(0, ·)", "GELU", "GELU"],
          [tx(t, "genGpt_c6", "Derivatives"), tx(t, "genGpt_c6a", "written by hand"), "PyTorch", "TensorFlow"],
          [tx(t, "genGpt_c7", "Trained on"), tx(t, "genGpt_c7a", "a processor, about 5 minutes"), tx(t, "genGpt_c7b", "a graphics card, 81 seconds"), tx(t, "genGpt_c7c", "data-centre hardware; OpenAI did not publish the time")],
        ]}
      />
      <p>
        {tx(t, "genGpt_nextBody",
          "Every row of the table changes a size or a tool, not an idea. The step from this program to the models of the earlier lessons was a tokenizer of word pieces, bigger sizes and PyTorch, which writes the back functions by itself and runs the products on a graphics card. The step from those to GPT-2 is more of the same, and the step to the assistants you use is more of the same again, followed by the fine-tuning on conversations of the first lesson on language models. The pieces you just wrote are inside all of them.")}
      </p>

      <KeyIdeas t={t} id="genGpt" items={[
        "A GPT is an embedding table, a stack of blocks of attention and MLP joined by a residual stream, and a softmax over the next token.",
        "Each piece needs a way forward and a way back; the chain rule joins the ways back into the derivative of the whole model.",
        "The mask is what makes it a language model: without it, training teaches the model to copy what it will not have when it writes.",
        "Measure derivatives before trusting them: a wrong one does not crash, it only learns badly.",
      ]} />

      <Related t={t} links={[
        { track: "AI", id: "transformers", title: tx(t, "genGpt_rel1", "Transformers"), why: tx(t, "genGpt_rel1b", "the block, the residual stream and layer norm, drawn.") },
        { track: "AI", id: "attention", title: tx(t, "genGpt_rel2", "Attention"), why: tx(t, "genGpt_rel2b", "queries, keys and values, slowly, before the code of this lesson.") },
        { track: "AI", id: "backpropagation", title: tx(t, "genGpt_rel3", "Backpropagation"), why: tx(t, "genGpt_rel3b", "the chain rule that each back function applies.") },
      ]} />
    </Article>
  );
}
