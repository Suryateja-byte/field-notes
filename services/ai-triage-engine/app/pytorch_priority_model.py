"""PyTorch priority-scoring model.

A tiny two-layer network maps the interpretable priority features from
:mod:`app.features` to a score in ``[0, 1]``. The score is bucketed into
``low`` / ``medium`` / ``high``.

The model ships with a *deterministic prior*: the first layer is the identity
and the second layer is a fixed importance vector over the features. Because
the features are non-negative they pass straight through the ReLU, so the
score is an explainable weighted sum of urgency signals — no trained binary
needs to be committed to the repository.

``training/train_pytorch_priority.py`` fits the exact same architecture for
real on ``sample_notes.csv`` and can save weights that :meth:`PriorityModel.load`
will pick up when present.
"""

from __future__ import annotations

import os
from typing import Optional, Tuple

import torch
import torch.nn as nn

from app.features import PRIORITY_FEATURE_NAMES, priority_features

# Importance prior over PRIORITY_FEATURE_NAMES:
# critical > error > volume > customer-impact > length.
_PRIOR_WEIGHTS = torch.tensor([2.6, 2.2, 1.6, 1.4, 0.4], dtype=torch.float32)
_PRIOR_BIAS = -2.3

HIGH_THRESHOLD = 0.66
MEDIUM_THRESHOLD = 0.40


class PriorityNet(nn.Module):
    """Features -> hidden (ReLU) -> sigmoid priority score."""

    def __init__(
        self,
        input_dim: int = len(PRIORITY_FEATURE_NAMES),
        hidden_dim: Optional[int] = None,
    ) -> None:
        super().__init__()
        hidden_dim = hidden_dim or input_dim
        self.fc1 = nn.Linear(input_dim, hidden_dim)
        self.fc2 = nn.Linear(hidden_dim, 1)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        hidden = torch.relu(self.fc1(x))
        return torch.sigmoid(self.fc2(hidden))

    @classmethod
    def with_prior(cls) -> "PriorityNet":
        """Build a net whose weights encode the deterministic urgency prior."""
        dim = len(PRIORITY_FEATURE_NAMES)
        net = cls(input_dim=dim, hidden_dim=dim)
        with torch.no_grad():
            net.fc1.weight.copy_(torch.eye(dim))
            net.fc1.bias.zero_()
            net.fc2.weight.copy_(_PRIOR_WEIGHTS.view(1, -1))
            net.fc2.bias.fill_(_PRIOR_BIAS)
        net.eval()
        return net


def label_for_score(score: float) -> str:
    """Bucket a priority score into a human-facing label."""
    if score >= HIGH_THRESHOLD:
        return "high"
    if score >= MEDIUM_THRESHOLD:
        return "medium"
    return "low"


class PriorityModel:
    """Inference wrapper around :class:`PriorityNet`."""

    framework = "pytorch"

    def __init__(self, net: Optional[PriorityNet] = None) -> None:
        self.net = net or PriorityNet.with_prior()
        self.net.eval()

    @classmethod
    def load(cls, weights_path: Optional[str] = None) -> "PriorityModel":
        """Load trained weights if a path is given and exists, else use the prior."""
        net = PriorityNet.with_prior()
        if weights_path and os.path.exists(weights_path):
            net.load_state_dict(torch.load(weights_path, map_location="cpu"))
            net.eval()
        return cls(net)

    def score(self, text: str) -> Tuple[float, str]:
        """Return ``(priority_score, priority_label)`` for a note."""
        feats = torch.from_numpy(priority_features(text)).unsqueeze(0)
        with torch.no_grad():
            score = float(self.net(feats).item())
        return round(score, 4), label_for_score(score)
