"""FastAPI application for the Field Notes AI Triage Engine.

Endpoints
---------
* ``GET  /health``          - liveness and model status
* ``POST /analyze-note``    - triage a single note
* ``POST /batch-analyze``   - triage up to 100 notes at once
* ``POST /compare-models``  - neural pipeline vs. keyword baseline
"""

from __future__ import annotations

from fastapi import FastAPI

from app import __version__
from app.features import CATEGORIES
from app.inference import TriageEngine
from app.schemas import (
    AnalyzeNoteRequest,
    AnalyzeNoteResponse,
    BatchAnalyzeRequest,
    BatchAnalyzeResponse,
    CompareModelsRequest,
    CompareModelsResponse,
    HealthResponse,
)

app = FastAPI(
    title="Field Notes AI Triage Engine",
    version=__version__,
    description=(
        "Analyzes short field notes and returns a category, priority, risk "
        "score, summary, and recommended action item. PyTorch scores priority; "
        "TensorFlow classifies the category."
    ),
)

# Models are tiny and stateless, so build the engine once at startup.
engine = TriageEngine()


@app.get("/health", response_model=HealthResponse, tags=["meta"])
def health() -> HealthResponse:
    """Report service liveness and which framework backs each model."""
    return HealthResponse(
        status="ok",
        version=__version__,
        categories=CATEGORIES,
        models=engine._models_info(),  # type: ignore[arg-type]
    )


@app.post("/analyze-note", response_model=AnalyzeNoteResponse, tags=["triage"])
def analyze_note(request: AnalyzeNoteRequest) -> AnalyzeNoteResponse:
    """Triage a single field note."""
    return AnalyzeNoteResponse(**engine.analyze(request.note))


@app.post("/batch-analyze", response_model=BatchAnalyzeResponse, tags=["triage"])
def batch_analyze(request: BatchAnalyzeRequest) -> BatchAnalyzeResponse:
    """Triage a batch of notes in one request."""
    return BatchAnalyzeResponse(**engine.analyze_batch(request.notes))


@app.post("/compare-models", response_model=CompareModelsResponse, tags=["triage"])
def compare_models(request: CompareModelsRequest) -> CompareModelsResponse:
    """Compare the neural pipeline against the transparent keyword baseline."""
    return CompareModelsResponse(**engine.compare_models(request.note))
