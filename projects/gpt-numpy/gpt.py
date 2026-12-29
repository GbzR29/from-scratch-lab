"""A GPT from scratch: Python and NumPy, no other library.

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
rng = np.random.default_rng(42)


# ── 1. The text and the tokenizer: one token per character ───────────────────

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
    return chars, index


# ── 2. The parameters: every number the training will adjust ─────────────────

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
    return p


# ── 3. The pieces: each returns its output and a function that, given the ────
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
    return xhat * g, back


MASK = np.triu(np.full((CONTEXT, CONTEXT), -np.inf, "f"), 1)   # -inf above the diagonal: no peeking ahead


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
    return out, back


def mlp(x, p, l, grads):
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
    return x2 + m, back


# ── 4. The whole model: characters in, a score for every next character out ──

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
    return logits, back


def loss_and_grads(p, ids, targets, learn=True):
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
    return loss, grads


# ── 5. Training: show it pieces of the book, correct it a little each time ──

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
    return log


# ── 6. Writing: one character at a time, each drawn from its probabilities ───

def write(p, chars, start, count, temperature=0.8):
    index = {c: i for i, c in enumerate(chars)}
    ids = [index[c] for c in start if c in index]
    for _ in range(count):
        logits, _ = forward(p, np.array([ids[-CONTEXT:]]))
        probs = softmax(logits[0, -1].astype("d") / temperature)
        ids.append(rng.choice(len(chars), p=probs))
    return "".join(chars[i] for i in ids)


def save(path, p, chars, log):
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
    print("done: open sample.txt")
