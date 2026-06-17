"""Train the TensorFlow category model on sample_notes.csv.

A real ``model.fit`` over the per-category keyword signal. Optional: the served
model falls back to a deterministic prior when no trained weights are present.
Run this to produce a Keras checkpoint that ``CategoryModel.load`` picks up.

    python training/train_tensorflow_category.py --epochs 200

The checkpoint is written under ``training/artifacts/`` (git-ignored).
"""

from __future__ import annotations

import argparse
import os
import sys

import numpy as np
import pandas as pd
import tensorflow as tf
from sklearn.model_selection import train_test_split

# Make the `app` package importable when run as a script from any directory.
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.features import CATEGORIES, category_signal  # noqa: E402
from app.tensorflow_category_model import build_category_network  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_CSV = os.path.join(HERE, "sample_notes.csv")
DEFAULT_OUT = os.path.join(HERE, "artifacts", "category_net.weights.h5")

_CAT_INDEX = {name: i for i, name in enumerate(CATEGORIES)}


def build_dataset(csv_path: str):
    df = pd.read_csv(csv_path)
    features = np.stack([category_signal(note) for note in df["note"]])
    labels = df["category"].map(_CAT_INDEX).fillna(_CAT_INDEX["other"]).to_numpy("int64")
    return features.astype("float32"), labels


def main() -> None:
    parser = argparse.ArgumentParser(description="Train the category model.")
    parser.add_argument("--csv", default=DEFAULT_CSV)
    parser.add_argument("--out", default=DEFAULT_OUT)
    parser.add_argument("--epochs", type=int, default=200)
    parser.add_argument("--lr", type=float, default=0.05)
    parser.add_argument("--seed", type=int, default=13)
    args = parser.parse_args()

    tf.random.set_seed(args.seed)
    np.random.seed(args.seed)

    x, y = build_dataset(args.csv)
    x_train, x_val, y_train, y_val = train_test_split(
        x, y, test_size=0.25, random_state=args.seed, stratify=None
    )

    model = build_category_network()
    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=args.lr),
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"],
    )
    model.fit(
        x_train,
        y_train,
        validation_data=(x_val, y_val),
        epochs=args.epochs,
        verbose=0,
    )

    train_loss, train_acc = model.evaluate(x_train, y_train, verbose=0)
    val_loss, val_acc = model.evaluate(x_val, y_val, verbose=0)
    print(f"train: loss={train_loss:.4f} acc={train_acc:.3f}")
    print(f"val:   loss={val_loss:.4f} acc={val_acc:.3f}")

    os.makedirs(os.path.dirname(args.out), exist_ok=True)
    model.save_weights(args.out)
    print(f"Saved weights to {args.out}")


if __name__ == "__main__":
    main()
