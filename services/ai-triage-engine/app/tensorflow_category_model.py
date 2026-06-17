"""TensorFlow category-classification model.

A single dense softmax layer maps the per-category keyword signal from
:mod:`app.features` to a probability distribution over :data:`CATEGORIES`.

Like the priority model it ships with a *deterministic prior*: the dense
weights are a scaled identity, so each category's keyword signal drives its own
logit and the softmax produces a calibrated-looking confidence. This keeps the
demo reproducible and avoids committing a trained binary.

``training/train_tensorflow_category.py`` fits the same architecture for real
on ``sample_notes.csv`` and can save weights that :meth:`CategoryModel.load`
picks up when present.
"""

from __future__ import annotations

import os
from typing import Optional, Tuple

import numpy as np
import tensorflow as tf

from app.features import CATEGORIES, category_signal

# Temperature applied to the keyword signal before softmax. Higher -> peakier,
# more confident-looking distributions.
CATEGORY_LOGIT_SCALE = 2.5

_HEAD_NAME = "category_head"


def build_category_network(num_categories: int = len(CATEGORIES)) -> tf.keras.Model:
    """A single dense softmax layer over the per-category signal vector."""
    return tf.keras.Sequential(
        [
            tf.keras.layers.Input(shape=(num_categories,)),
            tf.keras.layers.Dense(num_categories, activation="softmax", name=_HEAD_NAME),
        ]
    )


def _apply_prior(model: tf.keras.Model) -> None:
    """Set the dense layer to a scaled identity (the deterministic prior)."""
    dim = len(CATEGORIES)
    weight = (np.eye(dim) * CATEGORY_LOGIT_SCALE).astype("float32")
    bias = np.zeros(dim, dtype="float32")
    model.get_layer(_HEAD_NAME).set_weights([weight, bias])


class CategoryModel:
    """Inference wrapper around the Keras category network."""

    framework = "tensorflow"

    def __init__(self, model: Optional[tf.keras.Model] = None) -> None:
        if model is None:
            model = build_category_network()
            _apply_prior(model)
        self.model = model

    @classmethod
    def load(cls, weights_path: Optional[str] = None) -> "CategoryModel":
        """Load trained weights if a path is given and exists, else use the prior."""
        model = build_category_network()
        if weights_path and os.path.exists(weights_path):
            model.load_weights(weights_path)
        else:
            _apply_prior(model)
        return cls(model)

    def classify(self, text: str) -> Tuple[str, float]:
        """Return ``(category, category_score)`` for a note."""
        signal = category_signal(text).reshape(1, -1)
        probs = self.model(signal, training=False).numpy()[0]
        idx = int(np.argmax(probs))
        return CATEGORIES[idx], round(float(probs[idx]), 4)
