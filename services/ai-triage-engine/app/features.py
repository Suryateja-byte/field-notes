"""Lightweight, dependency-free text feature extraction.

This module is the single source of truth for the vocabulary used by all
three scorers:

* the PyTorch priority model (``pytorch_priority_model``)
* the TensorFlow category model (``tensorflow_category_model``)
* the transparent keyword baseline used by ``POST /compare-models``

Keeping the vocabulary in one place means the neural models and the baseline
agree on what counts as a "signal", so the comparison endpoint stays
meaningful instead of comparing apples to oranges.

Only the standard library and NumPy are used here so feature extraction never
depends on a deep-learning framework being importable.
"""

from __future__ import annotations

import re
from typing import Dict, List

import numpy as np

# Category labels, in the fixed order the models emit logits for.
# "other" is the catch-all and must stay last.
CATEGORIES: List[str] = [
    "infrastructure",
    "security",
    "performance",
    "bug",
    "customer",
    "documentation",
    "other",
]

# Substring-matched keyword vocab per category. Substrings are deliberate so
# that "deployment" fires on "deploy", "errors" on "error", and so on.
CATEGORY_KEYWORDS: Dict[str, List[str]] = {
    "infrastructure": [
        "deploy", "server", "timeout", "infra", "network", "latency",
        "downtime", "outage", "scaling", "kubernetes", "container",
        "cluster", "rollout", "dns",
    ],
    "security": [
        "security", "vulnerab", "breach", "unauthorized", "exploit", "leak",
        "attack", "csrf", "xss", "injection", "credential", "password",
    ],
    "performance": [
        "slow", "performance", "lag", "memory", "cpu", "bottleneck",
        "optimi", "throughput", "degraded", "spike", "load time",
    ],
    "bug": [
        "bug", "error", "crash", "exception", "broken", "regression",
        "stack trace", "null", "500", "fails", "fault",
    ],
    "customer": [
        "customer", "client", "complaint", "feedback", "churn",
        "support ticket", "subscriber",
    ],
    "documentation": [
        "docs", "documentation", "readme", "typo", "unclear", "guide",
        "tutorial", "missing doc", "wiki",
    ],
}

# "other" carries a constant baseline signal so notes that match nothing fall
# through to it instead of an arbitrary argmax over all-zero logits.
OTHER_BASELINE = 0.5

# Interpretable, non-negative priority features. Order is load-bearing: the
# deterministic PyTorch prior weights line up with this list.
PRIORITY_FEATURE_NAMES: List[str] = [
    "critical_terms",
    "error_terms",
    "volume_terms",
    "customer_impact",
    "length",
]

PRIORITY_TERMS: Dict[str, List[str]] = {
    "critical_terms": [
        "critical", "urgent", "blocker", "outage", "down", "breach",
        "security", "data loss", "production down", "p0", "sev1",
    ],
    "error_terms": [
        "error", "fail", "timeout", "exception", "broken", "bug", "500",
        "crash", "stack trace",
    ],
    "volume_terms": [
        "repeated", "multiple", "many", " all ", "constant", "every",
        "again", "continuous", "ongoing", "frequent",
    ],
    "customer_impact": [
        "customer", "client", "user", "production", "prod ", "revenue",
        "paying", "subscriber", "sla",
    ],
}

_TOKEN_RE = re.compile(r"[a-z0-9]+")


def normalize(text: str) -> str:
    """Lowercase and pad with spaces so leading/trailing word tokens match."""
    return f" {text.lower().strip()} "


def tokenize(text: str) -> List[str]:
    """Split text into lowercase alphanumeric tokens."""
    return _TOKEN_RE.findall(text.lower())


def _distinct_hits(text_lower: str, terms: List[str]) -> int:
    """Count how many distinct terms appear as substrings of the text."""
    return sum(1 for term in terms if term in text_lower)


def priority_term_hits(text: str) -> Dict[str, int]:
    """Distinct keyword hits per priority feature group.

    Shared by the feature builder and the keyword baseline so both observe the
    same evidence.
    """
    t = normalize(text)
    return {name: _distinct_hits(t, terms) for name, terms in PRIORITY_TERMS.items()}


def category_signal(text: str) -> np.ndarray:
    """Per-category keyword-hit vector aligned with :data:`CATEGORIES`."""
    t = normalize(text)
    signal = np.zeros(len(CATEGORIES), dtype="float32")
    for i, category in enumerate(CATEGORIES):
        if category == "other":
            signal[i] = OTHER_BASELINE
        else:
            signal[i] = float(_distinct_hits(t, CATEGORY_KEYWORDS[category]))
    return signal


def priority_features(text: str) -> np.ndarray:
    """Interpretable, non-negative priority feature vector.

    Non-negativity matters: the deterministic PyTorch scorer uses an identity
    first layer followed by ReLU, so these features pass through unchanged into
    the weighted sum. Each keyword group is normalized into ``[0, 1]``.
    """
    hits = priority_term_hits(text)
    word_count = max(len(tokenize(text)), 1)
    feats = np.array(
        [
            min(hits["critical_terms"] / 2.0, 1.0),
            min(hits["error_terms"] / 2.0, 1.0),
            min(hits["volume_terms"] / 2.0, 1.0),
            min(hits["customer_impact"] / 2.0, 1.0),
            min(word_count / 40.0, 1.0),
        ],
        dtype="float32",
    )
    return feats
