"""A diffusion model from scratch: Python and NumPy, no other library.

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
rng = np.random.default_rng(42)


# ── 1. The data: small drawings, a different one every time ──────────────────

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
    return images.reshape(n, PIXELS).astype("f"), label


# ── 2. The network: noisy image + class + time in, clean image out ───────────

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
    return h1, h2, h2 @ w3 + b3


# ── 3. Training: add noise, ask for the clean image, correct the weights ─────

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
    return params


# ── 4. Generation: start from pure noise and remove it step by step ──────────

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
    return x


# ── 5. Saving ────────────────────────────────────────────────────────────────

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
    print("done: open samples.png")
