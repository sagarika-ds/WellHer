"""BiLSTM next-cycle-length model. Trained on SYNTHETIC data: experimental, not clinically validated.
Train: python -m app.ml.cycle_lstm"""
from functools import lru_cache
from pathlib import Path

import numpy as np
import torch
from torch import nn

# Some machines fail in PyTorch's accelerated kernels ("could not create a primitive").
torch.backends.mkldnn.enabled = False

PATH = Path(__file__).with_name("cycle_lstm.pt")
SEQ = 6


class Model(nn.Module):
    def __init__(self):
        super().__init__()
        self.lstm = nn.LSTM(1, 24, batch_first=True, bidirectional=True)
        self.head = nn.Linear(48, 2)  # mean offset, log variance

    def forward(self, x):
        out = self.head(self.lstm(x)[0][:, -1])
        return x.mean(1)[:, 0] + out[:, 0], out[:, 1].clamp(-4, 4)


def synthetic(n, seed):
    g = np.random.default_rng(seed)
    base = g.normal(29, 2.5, (n, 1))
    noise = g.normal(0, 1, (n, SEQ + 1)) * g.uniform(0.5, 3, (n, 1))
    for i in range(1, SEQ + 1):
        noise[:, i] += 0.4 * noise[:, i - 1]  # neighbouring cycles are related
    d = torch.tensor((base + noise - 29) / 5, dtype=torch.float32)
    return d[:, :SEQ, None], d[:, SEQ]


def train():
    torch.manual_seed(0)
    (x, y), (vx, vy), (tx, ty) = synthetic(8000, 1), synthetic(1000, 2), synthetic(1000, 3)
    m, best = Model(), 1e9
    opt = torch.optim.Adam(m.parameters(), lr=0.01)
    for epoch in range(40):
        for b in torch.randperm(len(x)).split(128):
            n = int(torch.randint(1, SEQ + 1, (1,)))  # also learn from short histories
            mu, lv = m(x[b][:, -n:])
            loss = (lv + (y[b] - mu) ** 2 / lv.exp()).mean()
            opt.zero_grad()
            loss.backward()
            opt.step()
        with torch.no_grad():
            mu, lv = m(vx)
            val = (lv + (vy - mu) ** 2 / lv.exp()).mean().item()
        print(f"epoch {epoch + 1} val_loss {val:.4f}")
        if val < best:
            best = val
            torch.save(m.state_dict(), PATH)
    m.load_state_dict(torch.load(PATH, weights_only=True))
    with torch.no_grad():
        err = (m(tx)[0] - ty) * 5
        base = (tx.mean(1)[:, 0] - ty) * 5
    print(f"TEST (synthetic) model MAE {err.abs().mean():.2f} RMSE {err.pow(2).mean().sqrt():.2f}"
          f" | average baseline MAE {base.abs().mean():.2f} RMSE {base.pow(2).mean().sqrt():.2f}")
    with torch.no_grad():
        one = (m(tx[:, -1:])[0] - ty) * 5
    print(f"TEST (synthetic) with only 1 cycle: MAE {one.abs().mean():.2f}")


@lru_cache
def _load():
    m = Model()
    m.load_state_dict(torch.load(PATH, weights_only=True))
    return m.eval()


def _bilstm_by_hand(m: Model, x: torch.Tensor):
    """The same BiLSTM and trained weights, computed with plain matrix operations."""
    ends = []
    for suffix, steps in (("", range(x.shape[1])), ("_reverse", reversed(range(x.shape[1])))):
        w_in, w_h, b_in, b_h = (getattr(m.lstm, n + suffix) for n in
                                ("weight_ih_l0", "weight_hh_l0", "bias_ih_l0", "bias_hh_l0"))
        h = c = torch.zeros(1, m.lstm.hidden_size)
        seen = []
        for t in steps:
            i, f, g, o = (x[:, t] @ w_in.T + b_in + h @ w_h.T + b_h).chunk(4, dim=1)
            c = f.sigmoid() * c + i.sigmoid() * g.tanh()
            h = o.sigmoid() * c.tanh()
            seen.append(h)
        # Model.forward reads the last time step of both directions.
        ends.append(seen[-1] if not suffix else seen[0])
    out = m.head(torch.cat(ends, dim=1))
    return x.mean(1)[:, 0] + out[:, 0], out[:, 1].clamp(-4, 4)


def predict(lengths: list[int]) -> tuple[float, float]:
    x = torch.tensor([(n - 29) / 5 for n in lengths[-SEQ:]], dtype=torch.float32).view(1, -1, 1)
    model = _load()
    with torch.no_grad():
        try:
            mu, lv = model(x)
        except RuntimeError:
            mu, lv = _bilstm_by_hand(model, x)
    return mu.item() * 5 + 29, (lv / 2).exp().item() * 5


if __name__ == "__main__":
    train()
