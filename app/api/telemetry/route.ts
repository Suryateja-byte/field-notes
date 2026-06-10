import { readTelemetryAggregate, recordTelemetrySample, type TelemetrySample } from "@/lib/telemetry";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isValidSample(body: unknown): body is TelemetrySample {
  if (!body || typeof body !== "object") {
    return false;
  }

  const sample = body as {
    latencyMs?: unknown;
    outputTokens?: unknown;
    costUsd?: unknown;
    cacheHit?: unknown;
  };

  return (
    typeof sample.latencyMs === "number" &&
    sample.latencyMs >= 0 &&
    sample.latencyMs <= 120_000 &&
    typeof sample.outputTokens === "number" &&
    sample.outputTokens >= 0 &&
    sample.outputTokens <= 20_000 &&
    typeof sample.costUsd === "number" &&
    sample.costUsd >= 0 &&
    sample.costUsd <= 10 &&
    typeof sample.cacheHit === "boolean"
  );
}

export async function GET() {
  return Response.json(await readTelemetryAggregate(), {
    headers: {
      "Cache-Control": "s-maxage=300",
    },
  });
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json({ code: "invalid_request" }, { status: 400 });
  }

  if (!isValidSample(body)) {
    return Response.json({ code: "invalid_request" }, { status: 400 });
  }

  await recordTelemetrySample(body);
  return new Response(null, { status: 204 });
}
