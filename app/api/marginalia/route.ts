import { evaluateGuardrails, postProcessAnswer } from "@/lib/guardrails";
import { checkMarginaliaRateLimit } from "@/lib/rate-limit";
import { retrieve, type RetrievedSource } from "@/lib/rag";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const printablePattern = /^[\p{L}\p{N}\p{P}\p{S}\p{Zs}\n\r\t]+$/u;
const uncharted =
  "Uncharted waters — the journal records nothing on this. Ask about the specimens, the methods, or the voyage.";

function invalid() {
  return Response.json({ code: "invalid_request" }, { status: 400 });
}

function sse(events: { event: string; data: unknown }[]) {
  const body = events.map((item) => `event: ${item.event}\ndata: ${JSON.stringify(item.data)}\n\n`).join("");
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
    },
  });
}

function sourcePayload(sources: RetrievedSource[]) {
  return sources.map((source, index) => ({
    id: source.id,
    n: index + 1,
    plate: source.plate,
    slug: source.slug,
    heading: source.heading,
  }));
}

function deterministicAnswer(sources: RetrievedSource[]) {
  const primary = sources[0];
  if (!primary) {
    return uncharted;
  }

  return postProcessAnswer(
    `The journal records ${primary.text} †1`,
    [],
  );
}

function donePayload(start: number, outputTokens: number, cacheHit = true) {
  return {
    latencyMs: Date.now() - start,
    inputTokens: 0,
    outputTokens,
    costUsd: 0,
    cacheHit,
    guardrail: null,
  };
}

export async function POST(request: Request) {
  const start = Date.now();
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return invalid();
  }

  const question = typeof body === "object" && body ? (body as { question?: unknown }).question : null;
  const sessionId = typeof body === "object" && body ? (body as { sessionId?: unknown }).sessionId : null;

  if (
    typeof question !== "string" ||
    typeof sessionId !== "string" ||
    question.length < 3 ||
    question.length > 400 ||
    !uuidPattern.test(sessionId) ||
    !printablePattern.test(question)
  ) {
    return invalid();
  }

  if (process.env.MARGINALIA_ENABLED !== "true") {
    return Response.json({ code: "disabled" }, { status: 503 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!checkMarginaliaRateLimit(sessionId, ip)) {
    return Response.json({ code: "rate_limited" }, { status: 429 });
  }

  const sources = retrieve(question);
  const maxScore = sources[0]?.score ?? 0;
  const guardrail = evaluateGuardrails(question, maxScore);

  if (guardrail) {
    return sse([{ event: "guardrail", data: guardrail }]);
  }

  if (maxScore < 0.3) {
    return sse([
      { event: "sources", data: [] },
      { event: "delta", data: { text: uncharted } },
      { event: "done", data: donePayload(start, uncharted.split(/\s+/).length, false) },
    ]);
  }

  const answer = deterministicAnswer(sources);
  return sse([
    { event: "sources", data: sourcePayload(sources) },
    { event: "delta", data: { text: answer } },
    { event: "done", data: donePayload(start, answer.split(/\s+/).length) },
  ]);
}
