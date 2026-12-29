"""Trains the two-object diffusion model behind the composition laboratory
(CompositionFigure, Generative AI track).

    python scripts/models/composition_model.py weights.bin [steps]    (needs numpy)
    python scripts/models/composition_model.py --outlines

24x12 RGB pictures, one object in each 12x12 half: four shapes, four colours.
The condition is 16 numbers: 8 for the left object (4 shapes, 4 colours) and 8
for the right one. In 35 % of the examples the two blocks are merged into the
first, as a list of the words present, so one network learns both codes.

The file is float32, in the order W1 b1 W2 b2 W3 b3. The site's copy,
public/models/composition.bin, was trained with NumPy 2.3.5; another version
gives slightly different weights, so this script does not write over it (the
lesson quotes numbers of that file, checked by tests/composition.test.ts).
--outlines writes figures/genai/compositionShapes.ts, the judge's references.
"""

import os
import sys
from pathlib import Path

for key in ["OPENBLAS_NUM_THREADS", "OMP_NUM_THREADS", "MKL_NUM_THREADS"]:
    os.environ[key] = "1"

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
N = 12
D = N * N * 3 * 2
RGB = np.array([[1, .18, .16], [.14, .57, 1], [1, .8, .125], [.17, .94, .58]], dtype="f")   # red, blue, yellow, green
rng = np.random.default_rng(197)
row, col = np.mgrid[-5.5:6, -5.5:6].astype("f")


def examples(n):
    """n pictures (n, 864), left half then right half, and their conditions (n, 16)."""
    def between(a, b):
        return rng.uniform(a, b, (2 * n, 1, 1)).astype("f")

    def ink(d):                # d = distance to the outline in pixels, negative inside
        return np.clip(.5 - d, 0, 1)

    scale = between(.94, 1.03)
    x = (col - between(-.32, .32)) / scale
    y = (row - between(-.32, .32)) / scale
    r = np.hypot(x, y)
    moon = ink(r - 4.75) * (1 - ink(np.hypot(x - between(2.3, 3.3), y + 1.4) - 4.25))
    fold = np.abs((np.arctan2(x, -y) + between(-.035, .035) + np.pi / 5) % (2 * np.pi / 5) - np.pi / 5)
    star = ink((r * (np.cos(fold) + 2.72 * np.sin(fold)) - 5.9) / 1.18)
    u = np.abs(x)
    heart = ink(np.where(y < -.7, np.hypot(u - 2.13, y + 1.32) - 2.30,
                         np.maximum(np.hypot(np.maximum(0, u - 2.13), np.minimum(1., y + 1.32)) - 2.30,
                                    (u + .91 * y - 4.25) * .8)))
    square = ink(np.maximum(u, np.abs(y)) - 5.0)

    shape, colour = rng.integers(4, size=(2, 2 * n))
    light = np.choose(shape[:, None, None], [moon, star, heart, square])
    images = light[:, :, :, None] * RGB[colour, None, None, :]

    one = np.eye(4, dtype="f")
    cond = np.concatenate((one[shape], one[colour]), axis=1).reshape(n, 2, 8)
    loose = rng.random(n) < .35
    cond[loose, 0] = cond[loose].max(axis=1)       # every word present, in one block
    cond[loose, 1] = 0
    return images.reshape(n, D).astype("f"), cond.reshape(n, 16) * 7


def train(steps=13500, batch=80):
    params = []
    for i, o in [(D + 18, 176), (176, 176), (176, D)]:
        params += [rng.normal(0, np.sqrt(2 / i), (i, o)).astype("f"), np.zeros(o, "f")]
    w1, b1, w2, b2, w3, b3 = params
    m = [np.zeros_like(p) for p in params]
    v = [np.zeros_like(p) for p in params]
    for k in range(1, steps + 1):
        clean, cond = examples(batch)
        t = rng.uniform(0, np.pi / 2, (batch, 1)).astype("f")
        a, s = np.cos(t), np.sin(t)
        xt = a * clean + s * rng.standard_normal(clean.shape, dtype="f")
        x = np.hstack((xt, cond, 3 * a, 3 * s))
        h1 = np.maximum(0, x @ w1 + b1)
        h2 = np.maximum(0, h1 @ w2 + b2)
        error = h2 @ w3 + b3 - clean
        d3 = error * (2 / error.size)
        d2 = (d3 @ w3.T) * (h2 > 0)
        d1 = (d2 @ w2.T) * (h1 > 0)
        grads = [x.T @ d1, d1.sum(0), h1.T @ d2, d2.sum(0), h2.T @ d3, d3.sum(0)]
        rate = .00145 * (.08 + .92 * (1 - k / steps))
        for i, (g, p) in enumerate(zip(grads, params)):
            m[i] = .9 * m[i] + .1 * g
            v[i] = .999 * v[i] + .001 * g * g
            p -= rate * (m[i] / (1 - .9 ** k)) / (np.sqrt(v[i] / (1 - .999 ** k)) + 1e-8)
        if k == 1 or k % 500 == 0:
            print(f"step {k:5d}   mean squared error {np.mean(error ** 2):.4f}", flush=True)
    return params


def outlines():
    """The average light of each shape, in drawings the training did not see."""
    global rng
    rng = np.random.default_rng(7031)
    images, cond = examples(4096)
    keep = cond[:, 8:].sum(1) > 0                  # with two blocks, each half has its label
    label = cond[keep].reshape(-1, 8)[:, :4].argmax(1)
    light = images[keep].reshape(-1, N * N, 3).max(2)
    path = ROOT / "src/components/lesson/figures/genai/compositionShapes.ts"
    head = path.read_text(encoding="utf-8").split("export const")[0]
    rows = "".join('  "%s",\n' % "".join("%02d" % round(100 * float(x)) for x in light[label == k].mean(0).round(5)) for k in range(4))
    path.write_text(f"{head}export const OUTLINES = [\n{rows}];\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    if sys.argv[1] == "--outlines":
        outlines()
    else:
        trained = train(int(sys.argv[2]) if len(sys.argv) > 2 else 13500)
        Path(sys.argv[1]).write_bytes(b"".join(p.astype("<f4").tobytes() for p in trained))
