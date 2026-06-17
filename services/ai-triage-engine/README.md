# Field Notes AI Triage Engine

An optional FastAPI microservice that triages short field notes. Given a note,
it returns a **category**, **priority**, **risk score**, **summary**, and a
recommended **action item**.

- **PyTorch** backs the priority-scoring model.
- **TensorFlow** backs the category-classification model.
- **FastAPI** exposes the API layer.

The models are intentionally tiny. They ship with deterministic prior weights
derived from an interpretable keyword vocabulary (see `app/features.py`), so the
service is reproducible and runs with **no trained binaries committed** to the
repo. The `training/` scripts fit the same architectures for real on
`sample_notes.csv` and can emit checkpoints that the service will load when
present.

## Layout

```
services/ai-triage-engine/
├── app/
│   ├── main.py                      # FastAPI app + routes
│   ├── schemas.py                   # typed request/response models (Pydantic v2)
│   ├── features.py                  # shared keyword feature extraction
│   ├── pytorch_priority_model.py    # PyTorch priority scorer
│   ├── tensorflow_category_model.py # TensorFlow category classifier
│   └── inference.py                 # orchestration + keyword baseline
├── training/
│   ├── train_pytorch_priority.py
│   ├── train_tensorflow_category.py
│   └── sample_notes.csv
├── tests/test_api.py
├── requirements.txt
├── Dockerfile
└── conftest.py
```

## API

| Method | Path              | Description                                   |
|--------|-------------------|-----------------------------------------------|
| GET    | `/health`         | Liveness + which framework backs each model   |
| POST   | `/analyze-note`   | Triage a single note                          |
| POST   | `/batch-analyze`  | Triage up to 100 notes at once                |
| POST   | `/compare-models` | Neural pipeline vs. transparent keyword baseline |

### Example

Request:

```json
POST /analyze-note
{ "note": "Customer reported repeated timeout errors after the latest deployment." }
```

Response:

```json
{
  "category": "infrastructure",
  "priority": "high",
  "priority_score": 0.82,
  "category_score": 0.91,
  "summary": "Customer reported repeated timeout errors after the latest deployment.",
  "action_item": "Review deployment logs and rollback if needed.",
  "models": { "priority_model": "pytorch", "category_model": "tensorflow" }
}
```

(Scores are illustrative; exact values come from the deterministic prior.)

## Run locally

With Docker Compose (from the repo root):

```bash
docker compose -f docker-compose.ai.yml up --build
# service on http://localhost:8001 — docs at http://localhost:8001/docs
```

Without Docker:

```bash
cd services/ai-triage-engine
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001
```

Smoke test:

```bash
curl -s http://localhost:8001/health

curl -s -X POST http://localhost:8001/analyze-note \
  -H 'content-type: application/json' \
  -d '{"note":"Customer reported repeated timeout errors after the latest deployment."}'
```

## Train (optional)

```bash
cd services/ai-triage-engine
python training/train_pytorch_priority.py --epochs 300
python training/train_tensorflow_category.py --epochs 200
```

Checkpoints land in `training/artifacts/` (git-ignored). Point the service at
them with the `PRIORITY_WEIGHTS` and `CATEGORY_WEIGHTS` environment variables.

## Test

```bash
python -m pytest services/ai-triage-engine/tests -q
```
