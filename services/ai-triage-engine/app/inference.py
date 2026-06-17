"""Triage orchestration: combine the PyTorch and TensorFlow models.

The :class:`TriageEngine` runs a note through both models, then derives a short
extractive summary and a category-appropriate action item. It also exposes a
transparent keyword baseline so ``POST /compare-models`` can show the neural
pipeline side by side with a rule-based reference.
"""

from __future__ import annotations

import os
import re
from typing import Dict, List, Optional

import numpy as np

from app.features import (
    CATEGORIES,
    OTHER_BASELINE,
    category_signal,
    priority_term_hits,
)
from app.pytorch_priority_model import PriorityModel
from app.tensorflow_category_model import CategoryModel

# Recommended action item per category.
ACTION_ITEMS: Dict[str, str] = {
    "infrastructure": "Review deployment logs and rollback if needed.",
    "security": "Escalate to the security team and rotate any affected credentials.",
    "performance": "Profile the hot path and add monitoring around the bottleneck.",
    "bug": "File a bug ticket with reproduction steps and assign an owner.",
    "customer": "Acknowledge the customer and route the note to the support lead.",
    "documentation": "Update the relevant docs and link them from the note.",
    "other": "Triage manually and assign to the appropriate owner.",
}

_SENTENCE_SPLIT = re.compile(r"(?<=[.!?])\s+")
_MAX_SUMMARY_WORDS = 18


def summarize(note: str) -> str:
    """Extractive one-line summary: the first sentence, trimmed if long."""
    cleaned = note.strip()
    sentence = _SENTENCE_SPLIT.split(cleaned)[0].strip() if cleaned else ""
    if not sentence:
        sentence = cleaned[:140]

    words = sentence.split()
    if len(words) > _MAX_SUMMARY_WORDS:
        sentence = " ".join(words[:_MAX_SUMMARY_WORDS]).rstrip(",.;:") + "…"
    elif not sentence.endswith(("…", ".", "!", "?")):
        sentence += "."

    return sentence[:1].upper() + sentence[1:] if sentence else sentence


def action_for(category: str) -> str:
    """Recommended action item for a category."""
    return ACTION_ITEMS.get(category, ACTION_ITEMS["other"])


class TriageEngine:
    """Runs the priority and category models and assembles the result."""

    def __init__(
        self,
        priority_model: Optional[PriorityModel] = None,
        category_model: Optional[CategoryModel] = None,
    ) -> None:
        self.priority_model = priority_model or PriorityModel.load(
            os.getenv("PRIORITY_WEIGHTS")
        )
        self.category_model = category_model or CategoryModel.load(
            os.getenv("CATEGORY_WEIGHTS")
        )

    def _models_info(self) -> Dict[str, str]:
        return {
            "priority_model": self.priority_model.framework,
            "category_model": self.category_model.framework,
        }

    def analyze(self, note: str) -> dict:
        """Triage a single note."""
        priority_score, priority = self.priority_model.score(note)
        category, category_score = self.category_model.classify(note)
        return {
            "category": category,
            "priority": priority,
            "priority_score": priority_score,
            "category_score": category_score,
            "summary": summarize(note),
            "action_item": action_for(category),
            "models": self._models_info(),
        }

    def analyze_batch(self, notes: List[str]) -> dict:
        """Triage a batch of notes, preserving input order."""
        results = [self.analyze(note) for note in notes]
        return {"count": len(results), "results": results}

    def compare_models(self, note: str) -> dict:
        """Compare the neural pipeline against the keyword baseline."""
        neural = self.analyze(note)
        baseline = keyword_baseline(note)
        return {
            "note": note,
            "neural": neural,
            "baseline": baseline,
            "agreement": {
                "category_match": neural["category"] == baseline["category"],
                "priority_match": neural["priority"] == baseline["priority"],
            },
        }


def keyword_baseline(note: str) -> dict:
    """A transparent, NN-free reference classifier.

    Category: argmax of the raw keyword signal, falling back to ``other`` when
    no real category fires. Priority: a crude rule over keyword groups that
    deliberately differs from the neural sigmoid threshold, so the comparison
    endpoint can surface genuine disagreements.
    """
    signal = category_signal(note)
    real = signal.copy()
    other_idx = CATEGORIES.index("other")
    real[other_idx] = 0.0  # ignore the constant baseline when ranking

    if float(real.max()) <= 0.0:
        category = "other"
        category_score = 0.5
    else:
        idx = int(np.argmax(real))
        category = CATEGORIES[idx]
        total = float(real.sum()) + OTHER_BASELINE
        category_score = round(float(real[idx]) / total, 4)

    hits = priority_term_hits(note)
    crit, err, vol, cust = (
        hits["critical_terms"],
        hits["error_terms"],
        hits["volume_terms"],
        hits["customer_impact"],
    )
    if crit > 0 or (err + vol) >= 2:
        priority = "high"
    elif (err + vol + cust) >= 1:
        priority = "medium"
    else:
        priority = "low"

    raw = 0.2 + 0.25 * (3 * crit + 2 * err + vol + cust)
    priority_score = round(min(raw, 0.99), 4)

    return {
        "category": category,
        "priority": priority,
        "priority_score": priority_score,
        "category_score": category_score,
    }
