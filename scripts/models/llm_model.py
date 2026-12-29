"""Trains the two small language models of the Generative AI track: one that read
Machado de Assis (pt) and one that read Sherlock Holmes (en).

    python scripts/models/llm_model.py pt|en [steps]     (needs numpy and torch; a GPU helps)

1. Downloads the books from Project Gutenberg (public domain) into scripts/models/.cache.
2. Learns a byte-pair-encoding tokenizer of VOCAB tokens on them.
3. Trains a GPT (pre-norm transformer, tied embeddings) to predict the next token.
4. Writes public/models/llm-<lang>.bin, read by src/components/lesson/figures/genai/llm.ts:
   uint32 header length, a JSON header, then the weights. Matrices are int8 with one
   float32 scale per row (weight = scale * value), as PyTorch stores them (out x in);
   vectors are float32. The header also holds the tokenizer, the training curve, text
   written at a few moments of training, and reference numbers for the tests.

The default, 3,000 steps with dropout 0.2, takes about 80 s per model on an RTX 4060.
A first run of 6,000 steps with dropout 0.15 memorised the books (validation loss
rising after step 2,000): the lesson train-a-language-model tells that story.
"""

import json
import math
import re
import struct
import sys
import time
import unicodedata
import urllib.request
from collections import Counter
from pathlib import Path

import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F

ROOT = Path(__file__).resolve().parents[2]
CACHE = Path(__file__).resolve().parent / ".cache"

BOOKS = {
    "pt": [55752, 54829, 55682],      # Dom Casmurro, Memorias Posthumas de Braz Cubas, Quincas Borba
    "en": [1661, 834, 108],           # The Adventures, the Memoirs and the Return of Sherlock Holmes
}
PROMPT = {"pt": "Capitú", "en": "Holmes"}            # the start of the texts written during training
SAMPLE_AT = [0, 60, 250, 1000]                       # steps; the last text is written by the final model

VOCAB, CTX, D, LAYERS, HEADS = 1024, 128, 256, 4, 4
BATCH, RATE, DROP = 48, 2e-3, 0.2
torch.manual_seed(7)
rng = np.random.default_rng(7)


# ── Text ─────────────────────────────────────────────────────────────────────

def book(number):
    path = CACHE / f"{number}.txt"
    if not path.exists():
        CACHE.mkdir(exist_ok=True)
        url = f"https://www.gutenberg.org/cache/epub/{number}/pg{number}.txt"
        path.write_bytes(urllib.request.urlopen(url, timeout=60).read())
    text = path.read_text("utf-8").replace("\r", "")
    text = text.split("*** START OF", 1)[1].split("\n", 1)[1].split("*** END OF", 1)[0]
    return text


def clean(text):
    """One paragraph per line, plain quotes, no italics marks or illustrations."""
    text = unicodedata.normalize("NFC", text)
    for a, b in [("“", '"'), ("”", '"'), ("‘", "'"), ("’", "'"), ("--", "—"), ("_", ""), ("\t", " ")]:
        text = text.replace(a, b)
    text = re.sub(r"\[Illustra[^\]]*\]", "", text)
    paragraphs = [" ".join(p.split()) for p in re.split(r"\n\s*\n", text)]
    return "\n".join(p for p in paragraphs if p) + "\n"


def kind(c):
    """The four kinds of character the pre-tokenizer tells apart (llm.ts does the same)."""
    if c == "\n":
        return "n"
    if c == " ":
        return "s"
    if c.isalpha():
        return "L"
    if c.isdigit():
        return "N"
    return "P"


def pieces(text):
    """Words, numbers and runs of punctuation, each with the space before it; a newline alone."""
    out, i, n = [], 0, len(text)
    while i < n:
        start, k = i, kind(text[i])
        if k == "n" or (k == "s" and (i + 1 == n or kind(text[i + 1]) in "ns")):
            out.append(text[i])
            i += 1
            continue
        if k == "s":
            i += 1
            k = kind(text[i])
        i += 1
        while i < n and kind(text[i]) == k:
            i += 1
        out.append(text[start:i])
    return out


# ── Tokenizer: byte-pair encoding over characters ─────────────────────────────

def learn_bpe(text):
    """The alphabet (characters seen at least 20 times) and the merges, most frequent pair first."""
    chars = Counter(text)
    alphabet = sorted(c for c, n in chars.items() if n >= 20)
    words = Counter(pieces(text))
    seqs = {w: [c for c in w if c in alphabet] for w in words}
    tokens = list(alphabet)
    merges = []
    while len(tokens) < VOCAB:
        pairs = Counter()
        for w, n in words.items():
            s = seqs[w]
            for a, b in zip(s, s[1:]):
                pairs[a, b] += n
        if not pairs:
            break
        (a, b), _ = max(pairs.items(), key=lambda kv: (kv[1], kv[0]))
        merges.append((a, b))
        tokens.append(a + b)
        for w, s in seqs.items():
            i, out = 0, []
            while i < len(s):
                if i + 1 < len(s) and s[i] == a and s[i + 1] == b:
                    out.append(a + b)
                    i += 2
                else:
                    out.append(s[i])
                    i += 1
            seqs[w] = out
    return tokens, merges


def encoder(tokens, merges):
    index = {t: i for i, t in enumerate(tokens)}
    rank = {m: r for r, m in enumerate(merges)}
    cache = {}

    def word(w):
        if w not in cache:
            s = [c for c in w if c in index]
            while len(s) > 1:
                r, i = min((rank.get((s[i], s[i + 1]), math.inf), i) for i in range(len(s) - 1))
                if r == math.inf:
                    break
                s[i:i + 2] = [s[i] + s[i + 1]]
            cache[w] = [index[t] for t in s]
        return cache[w]

    return lambda text: [i for w in pieces(text) for i in word(w)]


# ── Model ────────────────────────────────────────────────────────────────────

class Block(nn.Module):
    def __init__(self):
        super().__init__()
        self.ln1, self.ln2 = nn.LayerNorm(D), nn.LayerNorm(D)
        self.qkv, self.proj = nn.Linear(D, 3 * D), nn.Linear(D, D)
        self.fc, self.out = nn.Linear(D, 4 * D), nn.Linear(4 * D, D)
        self.drop = nn.Dropout(DROP)

    def forward(self, x):
        n, t, _ = x.shape
        q, k, v = self.qkv(self.ln1(x)).split(D, 2)
        q, k, v = (z.view(n, t, HEADS, D // HEADS).transpose(1, 2) for z in (q, k, v))
        a = F.scaled_dot_product_attention(q, k, v, is_causal=True, dropout_p=DROP if self.training else 0)
        x = x + self.drop(self.proj(a.transpose(1, 2).reshape(n, t, D)))
        return x + self.drop(self.out(F.gelu(self.fc(self.ln2(x)), approximate="tanh")))


class GPT(nn.Module):
    def __init__(self):
        super().__init__()
        self.tok, self.pos = nn.Embedding(VOCAB, D), nn.Embedding(CTX, D)
        self.blocks = nn.ModuleList(Block() for _ in range(LAYERS))
        self.ln = nn.LayerNorm(D)
        self.drop = nn.Dropout(DROP)
        for name, p in self.named_parameters():
            if p.dim() == 2:
                nn.init.normal_(p, 0, 0.02 / (math.sqrt(2 * LAYERS) if name.endswith(("proj.weight", "out.weight")) else 1))

    def forward(self, ids):
        x = self.drop(self.tok(ids) + self.pos(torch.arange(ids.shape[1], device=ids.device)))
        for b in self.blocks:
            x = b(x)
        return self.ln(x) @ self.tok.weight.T            # the output layer is the token table itself


@torch.no_grad()
def write(model, start, count, seed, device, temperature=0.8):
    model.eval()
    g = torch.Generator(device=device).manual_seed(seed)
    ids = torch.tensor([start], device=device)
    for _ in range(count):
        p = F.softmax(model(ids[:, -CTX:])[0, -1] / temperature, -1)
        ids = torch.cat([ids, torch.multinomial(p, 1, generator=g)[None]], 1)
    model.train()
    return ids[0].tolist()


# ── Training ─────────────────────────────────────────────────────────────────

def train(lang, steps):
    text = clean("".join(book(b) for b in BOOKS[lang]))
    tokens, merges = learn_bpe(text)
    encode = encoder(tokens, merges)
    data = np.array(encode(text), dtype=np.int64)
    cut = int(len(data) * 0.95)                     # the last 5 % is never trained on
    train_ids, val_ids = data[:cut], data[cut:]
    print(f"{lang}: {len(text)} characters, {len(data)} tokens, {len(tokens)} in the vocabulary", flush=True)

    device = "cuda" if torch.cuda.is_available() else "cpu"
    model = GPT().to(device)
    print(sum(p.numel() for p in model.parameters()), "parameters on", device, flush=True)
    decay = [p for p in model.parameters() if p.dim() == 2]
    rest = [p for p in model.parameters() if p.dim() < 2]
    opt = torch.optim.AdamW([{"params": decay, "weight_decay": 0.1}, {"params": rest, "weight_decay": 0}], lr=RATE, betas=(0.9, 0.95))

    def batch(ids, n, r):
        at = r.integers(0, len(ids) - CTX - 1, n)
        x = np.stack([ids[i:i + CTX + 1] for i in at])
        return torch.from_numpy(x[:, :-1]).to(device), torch.from_numpy(x[:, 1:]).to(device)

    val_batches = [batch(val_ids, 64, np.random.default_rng(i)) for i in range(8)]

    @torch.no_grad()
    def val_loss():
        model.eval()
        loss = sum(F.cross_entropy(model(x).flatten(0, 1), y.flatten()).item() for x, y in val_batches) / len(val_batches)
        model.train()
        return loss

    start = encode(PROMPT[lang])
    curve, samples, best, best_state, avg = [], [], math.inf, None, None
    t0 = time.time()
    for step in range(steps + 1):
        if step in SAMPLE_AT:
            samples.append({"step": step, "loss": round(val_loss(), 3), "ids": write(model, start, 120, 1, device)})
        if step % 100 == 0:
            v = val_loss()
            curve.append([step, round(avg if avg is not None else v, 3), round(v, 3)])
            if v < best:
                best, best_state = v, {k: t.detach().clone() for k, t in model.state_dict().items()}
            print(step, f"train {avg or 0:.3f} val {v:.3f}", f"{time.time() - t0:.0f}s", flush=True)
        if step == steps:
            break
        rate = RATE * min(1, (step + 1) / 200) * (0.1 + 0.45 * (1 + math.cos(math.pi * step / steps)))
        for g in opt.param_groups:
            g["lr"] = rate
        x, y = batch(train_ids, BATCH, rng)
        loss = F.cross_entropy(model(x).flatten(0, 1), y.flatten())
        opt.zero_grad(set_to_none=True)
        loss.backward()
        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        opt.step()
        avg = loss.item() if avg is None else 0.98 * avg + 0.02 * loss.item()

    model.load_state_dict(best_state)
    samples.append({"step": max(s for s, _, v in curve if v == min(c[2] for c in curve)), "loss": round(best, 3), "ids": write(model, start, 120, 1, device)})
    return model.cpu().eval(), tokens, merges, encode, curve, samples, text, data


# ── Export ───────────────────────────────────────────────────────────────────

def export(lang, model, tokens, merges, encode, curve, samples, text, data):
    blob, names, arrays = bytearray(), [], {}
    for name, p in model.state_dict().items():
        a = p.numpy().astype(np.float32)
        entry = {"name": name, "shape": list(a.shape), "at": len(blob)}
        if a.ndim == 2:
            scale = np.abs(a).max(1, keepdims=True) / 127 + 1e-12
            q = np.round(a / scale).astype(np.int8)
            blob += scale.astype("<f4").tobytes() + q.tobytes()
            arrays[name] = (q * scale).astype(np.float32)
        else:
            blob += a.astype("<f4").tobytes()
            arrays[name] = a
        names.append(entry)

    # Reference numbers, from the weights as the page reads them (numpy, no torch)
    probe = encode(PROMPT[lang] + {"pt": " olhou para", "en": " looked at"}[lang])
    probs = reference(arrays, probe)
    top = np.argsort(-probs)[:5]
    header = {
        "lang": lang, "vocab": VOCAB, "ctx": CTX, "d": D, "layers": LAYERS, "heads": HEADS,
        "tokens": tokens, "merges": [[tokens.index(a), tokens.index(b)] for a, b in merges],
        "weights": names, "curve": curve,
        "samples": [{"step": s["step"], "loss": s["loss"], "ids": s["ids"]} for s in samples],
        "books": BOOKS[lang], "characters": len(text), "trainTokens": int(len(data) * 0.95), "params": sum(p.numel() for p in model.parameters()),
        "test": {"text": "Elle disse: \"Não sei.\"\n2 olhos" if lang == "pt" else "He said: \"I don't know.\"\n2 eyes",
                 "probe": probe, "top": top.tolist(), "probs": [round(float(probs[i]), 5) for i in top]},
    }
    header["test"]["ids"] = encode(header["test"]["text"])
    head = json.dumps(header, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    head += b" " * (-len(head) % 4)                 # the weights start on a multiple of 4 bytes
    out = ROOT / "public" / "models" / f"llm-{lang}.bin"
    out.write_bytes(struct.pack("<I", len(head)) + head + bytes(blob))
    print(out.name, len(head) + len(blob) + 4, "bytes")
    for s in samples:
        print(f"-- step {s['step']} (val {s['loss']}):", "".join(tokens[i] for i in s["ids"])[:300].replace("\n", " / "))


def reference(w, ids):
    """Next-token probabilities after `ids`, in plain numpy: the same sums as llm.ts."""
    def norm(x, g, b):
        m = x.mean(-1, keepdims=True)
        return (x - m) / np.sqrt(((x - m) ** 2).mean(-1, keepdims=True) + 1e-5) * g + b

    def gelu(x):
        return 0.5 * x * (1 + np.tanh(math.sqrt(2 / math.pi) * (x + 0.044715 * x ** 3)))

    t, hd = len(ids), D // HEADS
    x = w["tok.weight"][ids] + w["pos.weight"][:t]
    for layer in range(LAYERS):
        p = lambda k: w[f"blocks.{layer}.{k}"]
        q, k, v = np.split(norm(x, p("ln1.weight"), p("ln1.bias")) @ p("qkv.weight").T + p("qkv.bias"), 3, -1)
        att = np.zeros_like(x)
        for h in range(HEADS):
            s = slice(h * hd, (h + 1) * hd)
            e = q[:, s] @ k[:, s].T / math.sqrt(hd) + np.triu(np.full((t, t), -np.inf), 1)
            e = np.exp(e - e.max(1, keepdims=True))
            att[:, s] = (e / e.sum(1, keepdims=True)) @ v[:, s]
        x = x + att @ p("proj.weight").T + p("proj.bias")
        x = x + gelu(norm(x, p("ln2.weight"), p("ln2.bias")) @ p("fc.weight").T + p("fc.bias")) @ p("out.weight").T + p("out.bias")
    logits = norm(x[-1], w["ln.weight"], w["ln.bias"]) @ w["tok.weight"].T
    e = np.exp(logits - logits.max())
    return e / e.sum()


if __name__ == "__main__":
    lang = sys.argv[1] if len(sys.argv) > 1 else "pt"
    export(lang, *train(lang, int(sys.argv[2]) if len(sys.argv) > 2 else 3000))
