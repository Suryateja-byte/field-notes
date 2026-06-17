# Field Notes

A Next.js (App Router) field-notes / notes-style web project.

```bash
pnpm install
pnpm dev        # http://127.0.0.1:3100
pnpm build
pnpm test:e2e
```

See `PROGRESS.md` and `memory-bank/` for project context.

---

## Field Notes AI Triage Engine

An **optional** microservice that triages short field notes. Given a note, it
returns a **category**, **priority**, **risk score** (`priority_score`), a short
**summary**, and a recommended **action item**. It is fully self-contained under
`services/` and `clients/` and does not touch the Next.js app.

### Tech stack

| Layer | Tech | Role |
|-------|------|------|
| API | **FastAPI** | HTTP API layer for note analysis (`/analyze-note`, `/batch-analyze`, `/compare-models`, `/health`) |
| Priority model | **PyTorch** | Tiny network that scores priority (`low` / `medium` / `high`) |
| Category model | **TensorFlow** | Classifies the note's category |
| CLI client | **Go** | CLI for single and batch note analysis (`net/http` + `encoding/json`) |
| API client | **Java** | Typed SDK for service integration (OkHttp + Jackson) |
| Runtime | **Docker** | Containerized local runtime via Docker Compose |
| CI | **GitHub Actions** | Lightweight checks for the API and both clients (`.github/workflows/ai-triage-ci.yml`) |
| Action planning | **LangChain** | Optional prompt template for structured triage action recommendations |
| Cloud integration | **AWS / boto3 / Bedrock Runtime** | Optional client factory for cloud LLM action-plan generation |

The models are deliberately tiny and ship with deterministic prior weights, so
the service is reproducible and **no trained binaries are committed**. The
`services/ai-triage-engine/training/` scripts fit the same architectures for
real on `sample_notes.csv`. See
[`services/ai-triage-engine/README.md`](services/ai-triage-engine/README.md)
for the deep dive.

### Run locally (Docker)

```bash
docker compose -f docker-compose.ai.yml up --build
# service on http://localhost:8001 — interactive docs at http://localhost:8001/docs
```

### Analyze a note (curl)

```bash
curl -s -X POST http://localhost:8001/analyze-note \
  -H 'content-type: application/json' \
  -d '{"note":"Customer reported repeated timeout errors after the latest deployment."}'
```

```json
{
  "category": "infrastructure",
  "priority": "high",
  "priority_score": 0.82,
  "category_score": 0.83,
  "summary": "Customer reported repeated timeout errors after the latest deployment.",
  "action_item": "Review deployment logs and rollback if needed.",
  "models": { "priority_model": "pytorch", "category_model": "tensorflow" }
}
```

### Go CLI client

```bash
# single note
go run ./clients/go-fieldnotes-cli --note "Server timeout errors after deployment"

# point at a different host, or compare the neural pipeline vs the baseline
go run ./clients/go-fieldnotes-cli --url http://localhost:8001 --compare --note "..."

# batch: one note per line on stdin
printf "timeout after deploy\ntypo in the readme\n" | go run ./clients/go-fieldnotes-cli --batch
```

### Java client

```java
FieldNotesAiClient client = new FieldNotesAiClient("http://localhost:8001");
AnalyzeNoteResponse result =
    client.analyzeNote("Customer reported repeated timeout errors after the latest deployment.");

System.out.println(result.getCategory());   // infrastructure
System.out.println(result.getPriority());    // high
System.out.println(result.getActionItem());  // Review deployment logs and rollback if needed.
```

```bash
cd clients/java-fieldnotes-client && mvn test
```
