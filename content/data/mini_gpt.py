"""Orbit's own small GPT: 4 blocks, 128 numbers per token, 940,800 weights.

It has read nothing but the English lessons of Orbit (about 840,000 characters), so it writes
in their tone and knows nothing of the world. Good for looking inside, not for asking questions.

    import mini_gpt
    model, tok = mini_gpt.load()
    print(tok.decode(mini_gpt.generate(model, tok.encode("A model learns"), 40)))
"""
import re, os, json
import numpy as np
import torch
import torch.nn as nn
from torch.nn import functional as F

HERE = os.path.dirname(os.path.abspath(__file__))
END, USER, ASSISTANT, PAD = 1020, 1021, 1022, 1023


class Attention(nn.Module):
    def __init__(self, d, heads):
        super().__init__()
        self.heads = heads
        self.c_attn = nn.Linear(d, 3 * d)              # query, key and value in one matrix
        self.c_proj = nn.Linear(d, d)
        self.pattern = None                            # filled when keep_patterns is on
    def forward(self, x):
        B, T, C = x.shape
        q, k, v = (t.view(B, T, self.heads, C // self.heads).transpose(1, 2) for t in self.c_attn(x).split(C, dim=2))
        w = q @ k.transpose(-2, -1) / (C // self.heads) ** 0.5
        w = w.masked_fill(torch.tril(torch.ones(T, T)) == 0, float("-inf")).softmax(-1)
        self.pattern = w.detach()
        return self.c_proj((w @ v).transpose(1, 2).contiguous().view(B, T, C))


class MLP(nn.Module):
    def __init__(self, d):
        super().__init__()
        self.c_fc, self.c_proj = nn.Linear(d, 4 * d), nn.Linear(4 * d, d)
    def forward(self, x): return self.c_proj(F.gelu(self.c_fc(x)))


class Block(nn.Module):
    def __init__(self, d, heads):
        super().__init__()
        self.ln_1, self.attn, self.ln_2, self.mlp = nn.LayerNorm(d), Attention(d, heads), nn.LayerNorm(d), MLP(d)
    def forward(self, x):
        x = x + self.attn(self.ln_1(x))
        return x + self.mlp(self.ln_2(x))


class GPT(nn.Module):
    def __init__(self, vocab=1024, context=128, d=128, heads=4, blocks=4):
        super().__init__()
        self.context = context
        self.wte, self.wpe = nn.Embedding(vocab, d), nn.Embedding(context, d)
        self.h = nn.ModuleList([Block(d, heads) for _ in range(blocks)])
        self.ln_f = nn.LayerNorm(d)
    def forward(self, idx):
        x = self.wte(idx) + self.wpe(torch.arange(idx.shape[1]))
        for block in self.h: x = block(x)
        return self.ln_f(x) @ self.wte.weight.T        # the same table at the entrance and the exit


class Tokenizer:
    """byte pairs, merged in the order in which they were learned"""
    split = re.compile(r" ?[A-Za-z]+| ?[0-9]+| ?[^\sA-Za-z0-9]+|\s+")
    special = {"<|end|>": END, "<|user|>": USER, "<|assistant|>": ASSISTANT, "<|pad|>": PAD}
    def __init__(self, merges):
        self.merges = {tuple(m): 256 + i for i, m in enumerate(merges)}
        self.vocab = {i: bytes([i]) for i in range(256)}
        for (a, b), i in self.merges.items(): self.vocab[i] = self.vocab[a] + self.vocab[b]
        for s, i in self.special.items(): self.vocab[i] = s.encode()
    def word(self, w):
        t = list(w.encode())
        while len(t) > 1:
            best = min(zip(t, t[1:]), key=lambda p: self.merges.get(p, 10 ** 9))
            if best not in self.merges: break
            out, i = [], 0
            while i < len(t):
                if i < len(t) - 1 and (t[i], t[i + 1]) == best: out.append(self.merges[best]); i += 2
                else: out.append(t[i]); i += 1
            t = out
        return t
    def encode(self, text):
        ids = []
        for part in re.split(r"(<\|(?:end|user|assistant|pad)\|>)", text):
            if part in self.special: ids.append(self.special[part])
            else: ids += [i for w in self.split.findall(part) for i in self.word(w)]
        return ids
    def decode(self, ids): return b"".join(self.vocab[int(i)] for i in ids).decode("utf-8", "replace")
    def pieces(self, ids): return [self.vocab[int(i)].decode("utf-8", "replace") for i in ids]


def load():
    z = np.load(os.path.join(HERE, "mini_gpt.npz"))
    model = GPT()
    model.load_state_dict({k[2:]: torch.tensor((z[k].astype("f4") * z["s:" + k[2:]]) if "s:" + k[2:] in z.files else z[k].astype("f4")) for k in z.files if k.startswith("w:")})
    model.eval()
    return model, Tokenizer(json.loads(str(z["merges"])))


@torch.no_grad()
def generate(model, ids, steps, temperature=0.8, top_k=40, stop=END):
    ids = [END] + list(ids) if not ids or ids[0] not in (END, USER) else list(ids)
    for _ in range(steps):
        z = model(torch.tensor([ids[-model.context:]]))[0, -1]
        if temperature == 0: i = int(z.argmax())
        else:
            z = z / temperature
            if top_k: z = z.masked_fill(z < torch.topk(z, top_k)[0][-1], float("-inf"))
            i = int(torch.multinomial(z.softmax(-1), 1))
        if i == stop: break
        ids.append(i)
    return ids[1:] if ids[0] == END else ids
