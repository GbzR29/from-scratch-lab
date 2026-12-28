"""Trains the small variational autoencoder behind LatentMapFigure (Generative AI track).

    python scripts/models/latent_model.py        (needs numpy; about a minute)

256 pixels -> 128 -> 2 numbers -> 128 -> 256 pixels, on the drawings of
projects/diffusion-numpy. Writes public/models/latent-map.bin, little-endian:
the decoder (2x128 weights, 128 biases, 128x256, 256) as float32, then POINTS
encoded drawings, each as x, y, class in float32.
"""

import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "projects" / "diffusion-numpy"))
sys.dont_write_bytecode = True
from diffusion import PIXELS, draw, rng, save_png  # noqa: E402

H, POINTS, STEPS, BATCH, BETA = 128, 240, 16000, 128, 0.35


def layer(i, o, gain=2.0):
    return [rng.normal(0, (gain / i) ** 0.5, (i, o)).astype("f"), np.zeros(o, "f")]


p = layer(PIXELS, H) + layer(H, 4, 0.2) + layer(2, H) + layer(H, PIXELS)
m, v = [np.zeros_like(q) for q in p], [np.zeros_like(q) for q in p]


def encode(x):
    h = np.maximum(x @ p[0] + p[1], 0)
    out = h @ p[2] + p[3]
    return h, out[:, :2], np.clip(out[:, 2:], -8, 4)


def decode(z):
    h = np.maximum(z @ p[4] + p[5], 0)
    return h, 1 / (1 + np.exp(-(h @ p[6] + p[7])))


for k in range(1, STEPS + 1):
    x, _ = draw(BATCH)
    h1, mu, logvar = encode(x)
    eps = rng.standard_normal(mu.shape).astype("f")
    std = np.exp(logvar / 2)
    z = mu + std * eps
    h2, y = decode(z)
    beta = BETA * min(1, k / 4000)
    # loss = cross-entropy per image + beta * KL(q || N(0, 1))
    d4 = (y - x) / BATCH
    d3 = (d4 @ p[6].T) * (h2 > 0)
    dz = d3 @ p[4].T
    dmu = dz + beta * mu / BATCH
    dlv = dz * std * eps / 2 + beta * (np.exp(logvar) - 1) / 2 / BATCH
    d2 = np.hstack([dmu, dlv])
    d1 = (d2 @ p[2].T) * (h1 > 0)
    g = [x.T @ d1, d1.sum(0), h1.T @ d2, d2.sum(0), z.T @ d3, d3.sum(0), h2.T @ d4, d4.sum(0)]
    rate = 0.002 * (1 - 0.95 * k / STEPS)
    for i, gi in enumerate(g):
        m[i] = 0.9 * m[i] + 0.1 * gi
        v[i] = 0.999 * v[i] + 0.001 * gi * gi
        p[i] -= (rate * (m[i] / (1 - 0.9 ** k)) / (np.sqrt(v[i] / (1 - 0.999 ** k)) + 1e-8)).astype("f")
    if k % 2000 == 0:
        print(k, "pixel mse", round(float(np.mean((y - x) ** 2)), 4), "mu std", mu.std(0).round(2))

x, label = draw(POINTS)
mu = encode(x)[1]
points = np.hstack([mu, label[:, None]]).astype("<f4")
with open(ROOT / "public" / "models" / "latent-map.bin", "wb") as f:
    for q in p[4:]:
        f.write(q.astype("<f4").tobytes())
    f.write(points.tobytes())

if len(sys.argv) > 1:      # a preview of the whole map, for checking
    g = np.linspace(-2.5, 2.5, 15).astype("f")
    zz = np.array([[a, -b] for b in g for a in g], "f")
    tiles = decode(zz)[1].reshape(15, 15, 16, 16).transpose(0, 2, 1, 3).reshape(240, 240)
    save_png(sys.argv[1], tiles.repeat(3, 0).repeat(3, 1))
    print("range", mu.min(0), mu.max(0))
    test, _ = draw(1000)
    print("reconstruction mse", np.mean((decode(encode(test)[1])[1] - test) ** 2))
