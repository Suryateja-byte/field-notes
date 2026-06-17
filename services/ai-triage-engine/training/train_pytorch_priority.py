"""Train the PyTorch priority model on sample_notes.csv.

This is a real training loop over the interpretable priority features. It is
optional: the served model falls back to a deterministic prior when no trained
weights are present, so the API works out of the box. Run this to produce a
``.pt`` checkpoint that ``PriorityModel.load`` will pick up.

    python training/train_pytorch_priority.py --epochs 300

The checkpoint is written under ``training/artifacts/`` (git-ignored).
"""

from __future__ import annotations

import argparse
import os
import sys

import numpy as np
import pandas as pd
import torch
import torch.nn as nn
from sklearn.model_selection import train_test_split

# Make the `app` package importable when run as a script from any directory.
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.features import priority_features  # noqa: E402
from app.pytorch_priority_model import PriorityNet, label_for_score  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_CSV = os.path.join(HERE, "sample_notes.csv")
DEFAULT_OUT = os.path.join(HERE, "artifacts", "priority_net.pt")

# Map the priority label to a regression target in [0, 1].
PRIORITY_TARGET = {"high": 0.9, "medium": 0.6, "low": 0.2}


def build_dataset(csv_path: str):
    df = pd.read_csv(csv_path)
    features = np.stack([priority_features(note) for note in df["note"]])
    targets = df["priority"].map(PRIORITY_TARGET).fillna(0.2).to_numpy("float32")
    return features.astype("float32"), targets.reshape(-1, 1)


def main() -> None:
    parser = argparse.ArgumentParser(description="Train the priority model.")
    parser.add_argument("--csv", default=DEFAULT_CSV)
    parser.add_argument("--out", default=DEFAULT_OUT)
    parser.add_argument("--epochs", type=int, default=300)
    parser.add_argument("--lr", type=float, default=0.05)
    parser.add_argument("--seed", type=int, default=13)
    args = parser.parse_args()

    torch.manual_seed(args.seed)
    np.random.seed(args.seed)

    x, y = build_dataset(args.csv)
    x_train, x_val, y_train, y_val = train_test_split(
        x, y, test_size=0.25, random_state=args.seed
    )

    x_train_t = torch.from_numpy(x_train)
    y_train_t = torch.from_numpy(y_train)
    x_val_t = torch.from_numpy(x_val)
    y_val_t = torch.from_numpy(y_val)

    net = PriorityNet()
    optimizer = torch.optim.Adam(net.parameters(), lr=args.lr)
    loss_fn = nn.MSELoss()

    for epoch in range(1, args.epochs + 1):
        net.train()
        optimizer.zero_grad()
        loss = loss_fn(net(x_train_t), y_train_t)
        loss.backward()
        optimizer.step()
        if epoch % 50 == 0 or epoch == 1:
            net.eval()
            with torch.no_grad():
                val_loss = loss_fn(net(x_val_t), y_val_t).item()
            print(f"epoch {epoch:4d}  train_loss={loss.item():.4f}  val_loss={val_loss:.4f}")

    net.eval()
    with torch.no_grad():
        preds = net(x_val_t).squeeze(1).numpy()
    print("\nValidation predictions:")
    for score in preds:
        print(f"  score={score:.3f} -> {label_for_score(float(score))}")

    os.makedirs(os.path.dirname(args.out), exist_ok=True)
    torch.save(net.state_dict(), args.out)
    print(f"\nSaved checkpoint to {args.out}")


if __name__ == "__main__":
    main()
