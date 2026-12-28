"use client";

// Generative AI 6: a diffusion model in one Python file with NumPy — the plan,
// the data, the network (261 → 128 → 128 → 256, parameters counted), training
// with hand-written backpropagation and Adam, generation with guidance, saving
// a PNG; what to expect, opening the reader's own weights (Denoise `own`), the
// download, experiments, the distance to a large model.
// The listings, joined, ARE projects/diffusion-numpy/diffusion.py (tests/projects.test.ts).

import { Callout, CodeBlock, H2, H3, LessonTable } from "@/components/lesson/LessonComponents";
import { Equation } from "@/components/lesson/Tex";
import { tx } from "@/lib/tracks/tx";
import type { TrackTranslations } from "@/lib/tracks/types";
import { KeyIdeas, Article, Lead, Goals } from "@/components/lesson/Prose";
import { ProjectDownload } from "@/components/lesson/ProjectDownload";
import { Related } from "@/components/lesson/Related";
import { DenoiseFigure } from "@/components/lesson/figures/genai/DenoiseFigure";

const r = String.raw;
const FILE = "diffusion.py";

export function BuildADiffusionModelContent({ t }: { t: TrackTranslations }) {
  return (
    <Article>
      <Lead>
        {tx(t, "genBuild_intro",
          "In this lesson you write a complete diffusion model: the drawings it learns from, the network, the training and the generator. It is one Python file of about 160 lines, and NumPy is its only library. There is no machine learning framework to hide anything. It trains on an ordinary processor in a minute or so, and it is the program that trained the model you have been using in the figures of this track.")}
      </Lead>

      <Goals t={t} id="genBuild" items={[
        "Write a data generator, a small network and its training loop with NumPy.",
        "Match each line of the program with a formula from the earlier lessons.",
        "Generate images with classifier-free guidance.",
        "Load your own trained weights into the figure on this page.",
      ]} />

      <H2>{tx(t, "genBuild_planTitle", "The plan")}</H2>
      <p>
        {tx(t, "genBuild_planBody",
          "You need Python 3 and a terminal. Make a folder, install NumPy with the first command, and write the pieces below, in order, in a file called diffusion.py. The complete file can also be downloaded at the end of the lesson.")}
      </p>
      <CodeBlock lang="bash" filename="terminal" t={t}>{`python -m pip install numpy
python diffusion.py          # after the file is complete`}</CodeBlock>
      <CodeBlock lang="python" filename={FILE} t={t}>{r`"""A diffusion model from scratch: Python and NumPy, no other library.

    python -m pip install numpy
    python diffusion.py

It trains for a few minutes on the CPU, then writes samples.png (images it
generated) and weights.bin (the trained network).
"""

import struct
import zlib

import numpy as np

SIZE = 16                      # images are SIZE x SIZE pixels
PIXELS = SIZE * SIZE
CLASSES = ["moon", "planet", "star"]
HIDDEN = 128                   # neurons in each hidden layer
rng = np.random.default_rng(42)`}</CodeBlock>
      <p>
        {tx(t, "genBuild_planCode",
          "struct and zlib come with Python and are used only to save the picture. rng is the source of all random numbers, and 42 is its seed: with the same version of NumPy on the same kind of machine, you get the same training and the same images.")}
      </p>

      <H2>{tx(t, "genBuild_dataTitle", "1. The data")}</H2>
      <p>
        {tx(t, "genBuild_dataBody",
          "A model learns from many examples, and we have none. So we write a function that draws them: a moon, a planet or a star, each time with a different position, size and tilt. The drawing uses distances. For every pixel we calculate d, how far it is from the outline of the shape, with a negative sign inside. The function ink turns that into brightness: 1 well inside, 0 well outside and a soft step one pixel wide at the edge.")}
      </p>
      <CodeBlock lang="python" filename={FILE} t={t}>{r`# ── 1. The data: small drawings, a different one every time ──────────────────

row, col = np.mgrid[0:SIZE, 0:SIZE].astype("f") - (SIZE - 1) / 2   # 0 at the centre


def draw(n):
    """n random drawings: images (n, 256) with values 0..1, and their classes (n,)."""
    def between(a, b):
        return rng.uniform(a, b, (n, 1, 1)).astype("f")

    def ink(d):                # d = distance to the outline in pixels, negative inside
        return np.clip(0.5 - d, 0, 1)

    x = (col - between(-1.15, 1.15)) / between(0.93, 1.04)
    y = (row - between(-1.15, 1.15)) / between(0.93, 1.04)
    r = np.hypot(x, y)

    # Moon: a disc minus another disc
    moon = ink(r - 5.6) * (1 - ink(np.hypot(x - between(2.4, 4.4), y + 1.6) - 5.1))

    # Planet: a disc and a tilted ring
    a = between(0.32, 0.46)
    u, v = x * np.cos(a) - y * np.sin(a), x * np.sin(a) + y * np.cos(a)
    ring = ink(np.abs(np.hypot(u, v * 2.25) - 6.6) - 0.6)
    planet = np.maximum(ring, ink(r - 2.55))

    # Star: the distance to the nearest of its ten edges
    angle = np.arctan2(x, -y) + between(-0.09, 0.09)
    fold = np.abs((angle + np.pi / 5) % (2 * np.pi / 5) - np.pi / 5)
    star = ink((r * (np.cos(fold) + 2.2 * np.sin(fold)) - 6.95) / 1.7)

    label = rng.integers(0, 3, n)
    images = np.choose(label[:, None, None], [moon, planet, star])
    return images.reshape(n, PIXELS).astype("f"), label`}</CodeBlock>
      <ul className="list-disc space-y-2 pl-6">
        <li>{tx(t, "genBuild_d1", "row and col hold the coordinates of all the pixels, with 0 at the centre. between gives one random number per drawing, in the shape (n, 1, 1), so NumPy repeats it over the 16 × 16 pixels of that drawing.")}</li>
        <li>{tx(t, "genBuild_d2", "The moon is a disc of radius 5.6, multiplied by everything that is not inside a second disc, moved to the side.")}</li>
        <li>{tx(t, "genBuild_d3", "The planet is a disc of radius 2.55 and a ring. u and v are the coordinates rotated by the angle a. Stretching v by 2.25 flattens the ring, as if seen from the side.")}</li>
        <li>{tx(t, "genBuild_d4", "The star uses its symmetry. fold brings every direction to the same tenth of a turn, so one straight edge is enough for all ten.")}</li>
        <li>{tx(t, "genBuild_d5", "label is the class of each drawing, 0, 1 or 2, and np.choose picks the matching image. The result has one row of 256 numbers per image.")}</li>
      </ul>

      <H2>{tx(t, "genBuild_netTitle", "2. The network")}</H2>
      <p>
        {tx(t, "genBuild_netBody",
          "The network is a multi-layer perceptron, the simplest kind there is. It receives 261 numbers: the 256 noisy pixels, 3 for the class and 2 for the time. Two hidden layers of 128 neurons follow, and then the output with 256 numbers, its guess of the clean image.")}
      </p>
      <CodeBlock lang="python" filename={FILE} t={t}>{r`# ── 2. The network: noisy image + class + time in, clean image out ───────────

def new_network():
    sizes = [PIXELS + 3 + 2, HIDDEN, HIDDEN, PIXELS]
    params = []
    for i, o in zip(sizes, sizes[1:]):
        params += [rng.normal(0, (2 / i) ** 0.5, (i, o)).astype("f"), np.zeros(o, "f")]
    return params


def inputs(xt, onehot, a, s):
    """One row per image: 256 noisy pixels, 3 numbers for the class, 2 for the time."""
    return np.hstack([xt, 5 * onehot, 3 * a, 3 * s]).astype("f")


def forward(params, x):
    w1, b1, w2, b2, w3, b3 = params
    h1 = np.maximum(x @ w1 + b1, 0)
    h2 = np.maximum(h1 @ w2 + b2, 0)
    return h1, h2, h2 @ w3 + b3`}</CodeBlock>
      <Equation label={tx(t, "genBuild_eqNet", "The forward pass")}
        where={[
          [r`x`, tx(t, "genBuild_wX", "the input, one row of 261 numbers per image")],
          [r`W_1, W_2, W_3`, tx(t, "genBuild_wW", "the weight matrices, of 261 × 128, 128 × 128 and 128 × 256")],
          [r`b_1, b_2, b_3`, tx(t, "genBuild_wB", "the biases, one number per neuron")],
          [r`h_1, h_2`, tx(t, "genBuild_wH", "the outputs of the two hidden layers")],
          [r`\hat{x}_0`, tx(t, "genBuild_wOut", "the guess of the clean image")],
        ]}>
        {r`h_1 = \max(0,\; x W_1 + b_1), \quad h_2 = \max(0,\; h_1 W_2 + b_2), \quad \hat{x}_0 = h_2 W_3 + b_3`}
      </Equation>
      <p>
        {tx(t, "genBuild_netCount",
          "Count the parameters: 261 · 128 + 128 = 33 536, then 128 · 128 + 128 = 16 512, then 128 · 256 + 256 = 33 024. The total is 83 072. Stable Diffusion 1.5 has about 860 million in its denoiser alone, ten thousand times more.")}
      </p>
      <p>
        {tx(t, "genBuild_netInputs",
          "Two details of inputs deserve attention. The time goes in as a and s, the amounts of image and noise, because those are the numbers the network needs. And the class and the time are multiplied by 5 and by 3. They are 5 numbers against 256 pixels full of noise, and with larger values the network notices them from the start of training. In new_network, the random weights have variance 2 / i, where i is the number of inputs of the layer. This keeps the signal at the same size from one layer to the next.")}
      </p>

      <H2>{tx(t, "genBuild_trainTitle", "3. The training")}</H2>
      <p>
        {tx(t, "genBuild_trainBody",
          "Here is the heart of the program. Each of the 8 000 steps makes 128 new drawings, adds a random amount of noise to each one, asks for the clean images and corrects the weights.")}
      </p>
      <CodeBlock lang="python" filename={FILE} t={t}>{r`# ── 3. Training: add noise, ask for the clean image, correct the weights ─────

def train(steps=8000, batch=128):
    params = new_network()
    m = [np.zeros_like(p) for p in params]
    v = [np.zeros_like(p) for p in params]
    for k in range(1, steps + 1):
        clean, label = draw(batch)
        onehot = np.eye(3, dtype="f")[label]
        onehot[rng.random(batch) < 0.1] = 0            # 1 time in 10: hide the class
        t = rng.uniform(0, np.pi / 2, (batch, 1)).astype("f")
        a, s = np.cos(t), np.sin(t)
        noise = rng.standard_normal(clean.shape, dtype="f")
        xt = a * clean + s * noise                      # forward diffusion

        x = inputs(xt, onehot, a, s)
        h1, h2, guess = forward(params, x)
        error = guess - clean

        # Backpropagation
        d3 = 2 * error / error.size
        d2 = (d3 @ params[4].T) * (h2 > 0)
        d1 = (d2 @ params[2].T) * (h1 > 0)
        grads = [x.T @ d1, d1.sum(0), h1.T @ d2, d2.sum(0), h2.T @ d3, d3.sum(0)]

        # Adam, with a learning rate that shrinks as training goes on
        rate = 0.0016 * (1 - 0.95 * k / steps)
        for i, g in enumerate(grads):
            m[i] = 0.9 * m[i] + 0.1 * g
            v[i] = 0.999 * v[i] + 0.001 * g * g
            params[i] -= rate * (m[i] / (1 - 0.9 ** k)) / (np.sqrt(v[i] / (1 - 0.999 ** k)) + 1e-8)

        if k == 1 or k % 500 == 0:
            print(f"step {k:5d}   mean squared error {np.mean(error ** 2):.4f}")
    return params`}</CodeBlock>
      <ul className="list-disc space-y-2 pl-6">
        <li>{tx(t, "genBuild_t1", "onehot writes the class as three numbers: planet is 0, 1, 0. In one drawing out of ten it becomes 0, 0, 0. This is how the network also learns to work without a class, which guidance will need.")}</li>
        <li>{tx(t, "genBuild_t2", "t is an angle between 0 and π/2, the πt/2 of the formula in the lesson on diffusion. xt = a * clean + s * noise is that formula, written as code.")}</li>
        <li>{tx(t, "genBuild_t3", "error is the guess minus the right answer. The loss is the mean of its squares, and d3 is the derivative of that loss with respect to each output: 2 · error, divided by how many numbers were averaged.")}</li>
        <li>{tx(t, "genBuild_t4", "d2 and d1 carry the derivative back through the layers. Multiplying by the transposed matrix, .T, goes back through the weights. Multiplying by (h2 > 0) goes back through max(0, ·), whose slope is 1 where the neuron is on and 0 where it is off.")}</li>
        <li>{tx(t, "genBuild_t5", "grads has the derivative for each matrix, the input of the layer times what came back to its output, and for each bias, the sum over the images.")}</li>
      </ul>
      <Equation label={tx(t, "genBuild_eqAdam", "Adam, the update of one weight")}
        where={[
          [r`g`, tx(t, "genBuild_wG", "the derivative of the loss with respect to this weight")],
          [r`m`, tx(t, "genBuild_wM", "a running average of g: the direction, with the jitter smoothed out")],
          [r`v`, tx(t, "genBuild_wV", "a running average of g²: how large the derivatives usually are")],
          [r`k`, tx(t, "genBuild_wK", "the number of the step. The divisions by 1 − 0.9ᵏ and 1 − 0.999ᵏ correct the averages at the start, when they are still close to their initial 0")],
          [r`\eta`, tx(t, "genBuild_wEta", "the learning rate, rate in the program. It falls from 0.0016 to 5 % of that")],
          [r`w`, tx(t, "genBuild_wWeight", "the weight")],
        ]}>
        {r`\begin{gathered} m \leftarrow 0.9\,m + 0.1\,g \qquad v \leftarrow 0.999\,v + 0.001\,g^2 \\[4pt] w \leftarrow w - \eta\, \frac{m / (1 - 0.9^k)}{\sqrt{v / (1 - 0.999^k)} + 10^{-8}} \end{gathered}`}
      </Equation>
      <p>
        {tx(t, "genBuild_trainAdam",
          "Dividing by the usual size of the derivatives gives every weight steps of a similar length. The 10⁻⁸ avoids a division by zero.")}
      </p>

      <H2>{tx(t, "genBuild_genTitle", "4. The generator")}</H2>
      <p>
        {tx(t, "genBuild_genBody",
          "The network is trained. Now the loop that starts from pure noise. Read it beside the four lines of the reverse step: there is almost one line of code for each.")}
      </p>
      <CodeBlock lang="python" filename={FILE} t={t}>{r`# ── 4. Generation: start from pure noise and remove it step by step ──────────

def generate(params, label, count, steps=24, guidance=1.5):
    x = rng.standard_normal((count, PIXELS)).astype("f")
    onehot = np.zeros((count, 3), "f")
    onehot[:, label] = 1
    ones = np.ones((count, 1), "f")
    for k in range(steps):
        t, t_next = (1 - k / steps) * np.pi / 2, (1 - (k + 1) / steps) * np.pi / 2
        a, s = np.cos(t), np.sin(t)
        with_class = forward(params, inputs(x, onehot, a * ones, s * ones))[2]
        without = forward(params, inputs(x, 0 * onehot, a * ones, s * ones))[2]
        clean = np.clip(without + guidance * (with_class - without), 0, 1)
        noise = (x - a * clean) / s                     # what must be noise, if clean is right
        x = np.cos(t_next) * clean + np.sin(t_next) * noise
    return x`}</CodeBlock>
      <ul className="list-disc space-y-2 pl-6">
        <li>{tx(t, "genBuild_g1", "x begins as random numbers. onehot has a 1 in the column of the class we want, for all the images.")}</li>
        <li>{tx(t, "genBuild_g2", "t goes down from π/2 to 0 in equal steps, and t_next is where this step ends.")}</li>
        <li>{tx(t, "genBuild_g3", "The network runs twice, with the class and with zeros in its place. The next line is the formula of classifier-free guidance.")}</li>
        <li>{tx(t, "genBuild_g4", "np.clip keeps the guess between black and white. Without it, a strong guidance would carry impossible values into the next step.")}</li>
        <li>{tx(t, "genBuild_g5", "noise is what must be left if the guess is right, and the last line mixes both again with less noise.")}</li>
      </ul>

      <H2>{tx(t, "genBuild_saveTitle", "5. Saving the result")}</H2>
      <p>
        {tx(t, "genBuild_saveBody",
          "To avoid another library, the program writes the PNG itself. The format is a signature followed by blocks. Each block has its length, a name of four letters, its data and a checksum. IHDR gives the size, IDAT the compressed pixels, with a 0 before each row that means \"no filter\", and IEND marks the end. sheet arranges the small images on one page and enlarges them six times.")}
      </p>
      <CodeBlock lang="python" filename={FILE} t={t}>{r`# ── 5. Saving ────────────────────────────────────────────────────────────────

def save_png(path, grey):
    """A greyscale PNG from an array of 0..1 (a PNG is a header, zlib data and an end mark)."""
    def chunk(kind, data):
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data))

    h, w = grey.shape
    rows = b"".join(b"\0" + line.tobytes() for line in (np.clip(grey, 0, 1) * 255).astype("uint8"))
    with open(path, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 0, 0, 0, 0))
                + chunk(b"IDAT", zlib.compress(rows)) + chunk(b"IEND", b""))


def sheet(images, zoom=6):
    """A (rows, columns, 256) array as one big picture, with a gap around each image."""
    rows, columns, _ = images.shape
    tiles = np.pad(images.reshape(rows, columns, SIZE, SIZE), ((0, 0), (0, 0), (1, 1), (1, 1)), constant_values=0.25)
    page = tiles.transpose(0, 2, 1, 3).reshape(rows * (SIZE + 2), columns * (SIZE + 2))
    return page.repeat(zoom, 0).repeat(zoom, 1)


if __name__ == "__main__":
    network = train()
    with open("weights.bin", "wb") as f:
        for p in network:
            f.write(p.astype("<f4").tobytes())
    save_png("samples.png", sheet(np.stack([generate(network, c, 10) for c in range(3)])))
    print("done: open samples.png")`}</CodeBlock>

      <H2>{tx(t, "genBuild_runTitle", "Run it")}</H2>
      <p>
        {tx(t, "genBuild_runBody",
          "The program prints the error every 500 steps. It starts near 1.4 and falls to around 0.026. It never reaches zero, and it should not: at times with a lot of noise nobody could guess the exact drawing. On the computer where this lesson was written, the training took half a minute. At the end, open samples.png: ten moons, ten planets and ten stars that were not in any training image.")}
      </p>
      <p>
        {tx(t, "genBuild_runOwn",
          "The program also writes weights.bin, with the 83 072 numbers one after the other. Open it in this figure to see your own model work. The file is read by the page and is not sent anywhere.")}
      </p>
      <DenoiseFigure t={t} own />

      <H3>{tx(t, "genBuild_projTitle", "The whole program, ready to run")}</H3>
      <p>
        {tx(t, "genBuild_projBody",
          "The folder has diffusion.py, exactly as above, and instructions in English and Portuguese.")}
      </p>
      <ProjectDownload name="diffusion-numpy" t={t} />

      <H2>{tx(t, "genBuild_expTitle", "Now break it")}</H2>
      <LessonTable
        headers={[tx(t, "genBuild_tChange", "Change"), tx(t, "genBuild_tLook", "What to look for")]}
        rows={[
          [tx(t, "genBuild_x1", "train(steps=500)"), tx(t, "genBuild_x1b", "are the shapes already there? What is still missing?")],
          [tx(t, "genBuild_x2", "generate(…, steps=1)"), tx(t, "genBuild_x2b", "the average image that the lesson on diffusion predicts")],
          [tx(t, "genBuild_x3", "generate(…, guidance=6)"), tx(t, "genBuild_x3b", "less variety, and shapes that no training image had")],
          [tx(t, "genBuild_x4", "remove the line that hides the class"), tx(t, "genBuild_x4b", "guidance now relies on an answer the network never learned to give")],
          [tx(t, "genBuild_x5", "a fourth shape of your own in draw"), tx(t, "genBuild_x5b", "you must also change CLASSES, the 3 in three other functions and range(3) at the end. The figure above expects three classes, so it will not open that file")],
        ]}
      />

      <H2>{tx(t, "genBuild_nextTitle", "From here to a large model")}</H2>
      <LessonTable
        headers={["", tx(t, "genBuild_tOurs", "This program"), tx(t, "genBuild_tLarge", "Stable Diffusion 1.5")]}
        rows={[
          [tx(t, "genBuild_c1", "What it denoises"), tx(t, "genBuild_c1a", "256 pixels"), tx(t, "genBuild_c1b", "a latent of 64 × 64 × 4")],
          [tx(t, "genBuild_c2", "Network"), tx(t, "genBuild_c2a", "3 matrices, 83 thousand parameters"), tx(t, "genBuild_c2b", "U-Net with attention, 860 million")],
          [tx(t, "genBuild_c3", "Condition"), tx(t, "genBuild_c3a", "3 numbers"), tx(t, "genBuild_c3b", "77 vectors from CLIP, through cross-attention")],
          [tx(t, "genBuild_c4", "It predicts"), tx(t, "genBuild_c4a", "the clean image"), tx(t, "genBuild_c4b", "the noise")],
          [tx(t, "genBuild_c5", "Condition hidden in training"), "10 %", "10 %"],
        ]}
      />
      <p>
        {tx(t, "genBuild_nextBody",
          "The training loop and the generation loop would keep the same shape. The first thing to change is the network. In a perceptron, each pixel has its own weights, so what it learns in one corner is of no use in another. Convolutions share the weights between positions, which is why real image models use them. For that you will want a framework that calculates the derivatives and uses the graphics card, such as PyTorch. Now you know what it is doing for you.")}
      </p>
      <Callout type="tip" t={t}>
        {tx(t, "genBuild_own", "If you train on images instead of drawings made by a formula, use images that are yours or that you have permission to use. A small model with few images will also memorise them, so do not take a copy for a creation: compare the results with the training set.")}
      </Callout>

      <KeyIdeas t={t} id="genBuild" items={[
        "A diffusion model is a data source, a network, a training loop and a generation loop. Here they fit in one file.",
        "Training is one repeated question: this image has this much noise; what was it?",
        "Hiding the class in one example out of ten is all that guidance needs from the training.",
        "Large models change the network, the condition and the space, and keep the loops.",
      ]} />

      <Related t={t} links={[
        { track: "AI", id: "backpropagation", title: tx(t, "genBuild_rel1", "Backpropagation"), why: tx(t, "genBuild_rel1b", "where the lines d3, d2 and d1 come from.") },
        { track: "AI", id: "training", title: tx(t, "genBuild_rel2", "Training: Initialisation & Optimisers"), why: tx(t, "genBuild_rel2b", "Adam and the 2 / i of the initial weights, explained slowly.") },
        { track: "AI", id: "cnn", title: tx(t, "genBuild_rel3", "Convolutional Neural Networks"), why: tx(t, "genBuild_rel3b", "the next improvement for this program.") },
      ]} />
    </Article>
  );
}
