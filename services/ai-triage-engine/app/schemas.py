"""Typed request/response schemas for the triage API (Pydantic v2)."""

from __future__ import annotations

from typing import List

from pydantic import BaseModel, Field

_EXAMPLE_NOTE = "Customer reported repeated timeout errors after the latest deployment."


class AnalyzeNoteRequest(BaseModel):
    """A single field note to triage."""

    note: str = Field(
        ...,
        min_length=1,
        max_length=5000,
        description="Free-text field note to analyze.",
        examples=[_EXAMPLE_NOTE],
    )


class ModelsInfo(BaseModel):
    """Which framework produced each part of the result."""

    priority_model: str = Field(..., examples=["pytorch"])
    category_model: str = Field(..., examples=["tensorflow"])


class AnalyzeNoteResponse(BaseModel):
    """Triage result for a single note."""

    category: str = Field(..., examples=["infrastructure"])
    priority: str = Field(..., examples=["high"])
    priority_score: float = Field(..., ge=0.0, le=1.0, examples=[0.82])
    category_score: float = Field(..., ge=0.0, le=1.0, examples=[0.91])
    summary: str = Field(..., examples=["Deployment issue causing repeated timeout errors."])
    action_item: str = Field(..., examples=["Review deployment logs and rollback if needed."])
    models: ModelsInfo


class BatchAnalyzeRequest(BaseModel):
    """A batch of notes to triage in one call."""

    notes: List[str] = Field(
        ...,
        min_length=1,
        max_length=100,
        description="Up to 100 notes to analyze.",
    )


class BatchAnalyzeResponse(BaseModel):
    """Results for a batch request, in the same order as the input."""

    count: int
    results: List[AnalyzeNoteResponse]


class CompareModelsRequest(BaseModel):
    """A note to run through both the neural pipeline and the baseline."""

    note: str = Field(..., min_length=1, max_length=5000, examples=[_EXAMPLE_NOTE])


class BaselineResult(BaseModel):
    """Result from the transparent keyword baseline (no neural network)."""

    category: str
    priority: str
    priority_score: float = Field(..., ge=0.0, le=1.0)
    category_score: float = Field(..., ge=0.0, le=1.0)


class Agreement(BaseModel):
    """Whether the neural pipeline and the baseline agree."""

    category_match: bool
    priority_match: bool


class CompareModelsResponse(BaseModel):
    """Side-by-side comparison of the neural pipeline and the baseline."""

    note: str
    neural: AnalyzeNoteResponse
    baseline: BaselineResult
    agreement: Agreement


class HealthResponse(BaseModel):
    """Liveness and model-loading status."""

    status: str = Field(..., examples=["ok"])
    version: str
    categories: List[str]
    models: ModelsInfo
