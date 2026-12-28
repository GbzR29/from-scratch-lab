"""Trains the small text-to-image diffusion model behind the Prompt Laboratory
(PromptLabFigure, Generative AI track).

    python scripts/models/prompt_model.py [preview.png] [steps]    (needs numpy)

16x16 RGB drawings of one shape, with a colour, a size and a place. The prompt
is a set of known words (WORDS). In training each of the four attributes is
left out of the prompt 3 times in 10, and the whole prompt 1 time in 10, so
the model learns to choose what the prompt does not say.
Writes public/models/prompt-lab.bin: for each weight array, a float32 scale and
then int8 values; weight = scale * value. Layer sizes: SIZES.
"""

import struct
import sys
import time
import zlib
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
rng = np.random.default_rng(7)
N = 16
D = N * N * 3
SHAPES = ["moon", "planet", "star", "heart"]
COLOURS = {"red": (1, .22, .2), "yellow": (1, .82, .2), "green": (.25, .85, .4), "blue": (.25, .5, 1), "white": (.95, .95, .95)}
SIZES_W = ["small", "big"]
PLACES = ["left", "right", "top", "bottom"]
WORDS = SHAPES + list(COLOURS) + SIZES_W + PLACES
W = len(WORDS)
H = int(sys.argv[3]) if len(sys.argv) > 3 else 256
SIZES = [D + W + 2, H, H, H, D]
# Most pixels are black, so the drawings are weak next to the noise. The model works on
# GAIN * (pixel - MEAN), about as strong as the noise, and the shape is settled in more steps.
GAIN, MEAN = 4.0, .1
RGB = np.array(list(COLOURS.values()), "f")

row, col = np.mgrid[0:N, 0:N].astype("f") - (N - 1) / 2


def draw(n):
    def between(a, b):
        return rng.uniform(a, b, (n, 1, 1)).astype("f")

    def ink(d):
        return np.clip(.5 - d, 0, 1)

    shape, colour = rng.integers(0, 4, n), rng.integers(0, 5, n)
    big, place = rng.integers(0, 2, n), rng.integers(0, 4, n)
    scale = np.where(big[:, None, None] == 1, between(.80, .90), between(.42, .48))
    shift = np.where(big == 1, 1.7, 4.0)[:, None, None]
    cx = np.choose(place, [-1, 1, 0, 0])[:, None, None] * shift + between(-.4, .4)
    cy = np.choose(place, [0, 0, -1, 1])[:, None, None] * shift + between(-.4, .4)
    x, y = (col - cx) / scale, (row - cy) / scale
    r = np.hypot(x, y)
    px = scale                       # distances back to pixels, so edges stay one pixel soft
    moon = ink((r - 6.2) * px) * (1 - ink((np.hypot(x - 3.6, y + 1.8) - 5.4) * px))
    a = .4
    u, v = x * np.cos(a) - y * np.sin(a), x * np.sin(a) + y * np.cos(a)
    planet = np.maximum(ink((np.abs(np.hypot(u, v * 2.4) - 7) - .75) * px), ink((r - 3.4) * px))
    ang = np.arctan2(x, -y)
    fold = np.abs((ang + np.pi / 5) % (2 * np.pi / 5) - np.pi / 5)
    star = ink((r * (np.cos(fold) + 2.0 * np.sin(fold)) - 7.6) / 1.7 * px)
    hx = np.abs(x)
    # heart: two discs and a wedge
    heart = np.maximum(ink((np.hypot(hx - 3.0, y + 2.2) - 3.5) * px),
                       ink(np.maximum((hx + y - 5.7) * .7071, -y - 1.2 - 0 * hx) * px) * (y > -1.4))
    grey = np.choose(shape[:, None, None], [moon, planet, star, heart])
    img = grey[..., None] * RGB[colour][:, None, None, :]
    words = np.zeros((n, W), "f")
    i = np.arange(n)
    for ids in (shape, 4 + colour, 9 + big, 11 + place):
        words[i, ids] = rng.random(n) < .7
    words[rng.random(n) < .1] = 0
    return img.reshape(n, D).astype("f"), words, (shape, colour, big, place)


def forward(p, x):
    """Three hidden layers; the second and the third add to the one before (residual)."""
    h1 = np.maximum(x @ p[0] + p[1], 0)
    r2 = np.maximum(h1 @ p[2] + p[3], 0)
    h2 = h1 + r2
    r3 = np.maximum(h2 @ p[4] + p[5], 0)
    h3 = h2 + r3
    return h1, r2, h2, r3, h3, h3 @ p[6] + p[7]


def pack(xt, words, a, s):
    return np.hstack([xt, 4 * words, 3 * a, 3 * s]).astype("f")


def train(steps, batch=192):
    p = []
    for i, o in zip(SIZES, SIZES[1:]):
        p += [rng.normal(0, (1 / i) ** .5, (i, o)).astype("f"), np.zeros(o, "f")]
    p[6] *= .2
    m, v = [np.zeros_like(q) for q in p], [np.zeros_like(q) for q in p]
    ema = [q.copy() for q in p]
    t0 = time.time()
    for k in range(1, steps + 1):
        img, words, _ = draw(batch)
        img = GAIN * (img - MEAN)
        t = rng.uniform(0, np.pi / 2, (batch, 1)).astype("f")
        a, s = np.cos(t), np.sin(t)
        x = pack(a * img + s * rng.standard_normal(img.shape, dtype="f"), words, a, s)
        h1, r2, h2, r3, h3, y = forward(p, x)
        e = y - img
        d4 = e * (2 / e.size)
        g3 = d4 @ p[6].T
        d3 = g3 * (r3 > 0)
        g2 = g3 + d3 @ p[4].T
        d2 = g2 * (r2 > 0)
        g1 = g2 + d2 @ p[2].T
        d1 = g1 * (h1 > 0)
        rate = .001 * min(1, k / 300) * (1 - .97 * k / steps)
        grads = [x.T @ d1, d1.sum(0), h1.T @ d2, d2.sum(0), h2.T @ d3, d3.sum(0), h3.T @ d4, d4.sum(0)]
        for i, g in enumerate(grads):
            m[i] += .1 * (g - m[i])
            v[i] += .001 * (g * g - v[i])
            p[i] -= rate * (m[i] / (1 - .9 ** k)) / (np.sqrt(v[i] / (1 - .999 ** k)) + 1e-8)
            ema[i] += .002 * (p[i] - ema[i])
        if k % 2000 == 0:
            print(k, round(float(np.mean(e * e)) / GAIN ** 2, 5), f"{time.time() - t0:.0f}s", flush=True)
    return ema


def generate(p, words, seed, steps=24, w=2.0, negative=None):
    r = np.random.default_rng(seed)
    n = len(words)
    x = r.standard_normal((n, D)).astype("f")
    neg = np.zeros_like(words) if negative is None else negative
    one = np.ones((n, 1), "f")
    for k in range(steps):
        t, q = (1 - k / steps) * np.pi / 2, (1 - (k + 1) / steps) * np.pi / 2
        a, s = np.cos(t), np.sin(t)
        c = forward(p, pack(x, words, a * one, s * one))[-1]
        u = forward(p, pack(x, neg, a * one, s * one))[-1]
        y = np.clip(u + w * (c - u), -GAIN * MEAN, GAIN * (1 - MEAN))
        x = np.cos(q) * y + np.sin(q) * (x - a * y) / s
    return x / GAIN + MEAN


def bag(text):
    b = np.zeros(W, "f")
    for token in text.split():
        if token in WORDS:
            b[WORDS.index(token)] = 1
    return b


def save_rgb(path, img):
    def chunk(kind, data):
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data))
    h, w, _ = img.shape
    rows = b"".join(b"\0" + l.tobytes() for l in (np.clip(img, 0, 1) * 255).astype("uint8"))
    Path(path).write_bytes(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0))
                           + chunk(b"IDAT", zlib.compress(rows)) + chunk(b"IEND", b""))


def quantise(p):
    out, q = b"", []
    for a in p:
        scale = float(np.abs(a).max()) / 127
        i = np.round(a / scale).astype("i1")
        out += struct.pack("<f", scale) + i.tobytes()
        q.append((i * scale).astype("f"))
    return out, q


if __name__ == "__main__":
    net = train(int(sys.argv[2]) if len(sys.argv) > 2 else 60000)
    data, q = quantise(net)
    out = Path(sys.argv[4]) if len(sys.argv) > 4 else ROOT / "public" / "models" / "prompt-lab.bin"
    out.write_bytes(data)
    print(len(data), "bytes")
    if len(sys.argv) > 1:
        rows = ["star", "red heart", "small blue moon right", "big yellow star", "green planet top", "white small", "red blue star", ""]
        imgs = [draw(12)[0]] + [generate(q, np.tile(bag(t), (12, 1)), 1) for t in rows]
        big = np.stack(imgs).reshape(len(imgs), 12, N, N, 3)
        big = np.pad(big, ((0, 0), (0, 0), (1, 1), (1, 1), (0, 0)), constant_values=.3)
        big = big.transpose(0, 2, 1, 3, 4).reshape(len(imgs) * 18, 12 * 18, 3)
        save_rgb(sys.argv[1], big.repeat(4, 0).repeat(4, 1))
