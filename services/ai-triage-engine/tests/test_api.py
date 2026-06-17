"""API tests for the Field Notes AI Triage Engine.

These import the FastAPI app, which builds both the PyTorch and TensorFlow
models with their deterministic priors, so results are reproducible.
"""

from fastapi.testclient import TestClient

from app.features import CATEGORIES
from app.main import app

client = TestClient(app)

SAMPLE = "Customer reported repeated timeout errors after the latest deployment."


def test_health():
    resp = client.get("/health")
    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] == "ok"
    assert body["models"]["priority_model"] == "pytorch"
    assert body["models"]["category_model"] == "tensorflow"
    assert body["categories"] == CATEGORIES


def test_analyze_note_shape_and_values():
    resp = client.post("/analyze-note", json={"note": SAMPLE})
    assert resp.status_code == 200
    body = resp.json()

    # Required keys are all present.
    for key in (
        "category",
        "priority",
        "priority_score",
        "category_score",
        "summary",
        "action_item",
        "models",
    ):
        assert key in body

    # The sample note is an infrastructure issue and high priority.
    assert body["category"] == "infrastructure"
    assert body["priority"] == "high"
    assert 0.0 <= body["priority_score"] <= 1.0
    assert 0.0 <= body["category_score"] <= 1.0
    assert body["priority_score"] >= 0.66
    assert body["summary"]
    assert body["action_item"]
    assert body["models"] == {"priority_model": "pytorch", "category_model": "tensorflow"}


def test_analyze_note_is_deterministic():
    first = client.post("/analyze-note", json={"note": SAMPLE}).json()
    second = client.post("/analyze-note", json={"note": SAMPLE}).json()
    assert first == second


def test_empty_note_is_rejected():
    resp = client.post("/analyze-note", json={"note": ""})
    assert resp.status_code == 422


def test_low_priority_documentation_note():
    resp = client.post(
        "/analyze-note",
        json={"note": "Found a typo in the onboarding guide; the readme link is broken."},
    )
    body = resp.json()
    assert body["category"] == "documentation"
    assert body["priority"] == "low"


def test_batch_analyze():
    notes = [SAMPLE, "Update the docs with the new pagination defaults."]
    resp = client.post("/batch-analyze", json={"notes": notes})
    assert resp.status_code == 200
    body = resp.json()
    assert body["count"] == 2
    assert len(body["results"]) == 2
    assert body["results"][0]["category"] == "infrastructure"


def test_batch_analyze_empty_list_rejected():
    resp = client.post("/batch-analyze", json={"notes": []})
    assert resp.status_code == 422


def test_compare_models():
    resp = client.post("/compare-models", json={"note": SAMPLE})
    assert resp.status_code == 200
    body = resp.json()
    assert body["note"] == SAMPLE
    assert body["neural"]["category"] == "infrastructure"
    assert "category" in body["baseline"]
    assert "priority" in body["baseline"]
    assert isinstance(body["agreement"]["category_match"], bool)
    assert isinstance(body["agreement"]["priority_match"], bool)
    # Neural and baseline agree on the category for this clear-cut note.
    assert body["agreement"]["category_match"] is True
