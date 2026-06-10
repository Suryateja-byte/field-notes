"use client";

export type TelemetrySample = {
  latencyMs: number;
  outputTokens: number;
  costUsd: number;
  cacheHit: boolean;
};

export type SessionTelemetry = {
  answers: number;
  lastLatencyMs: number;
  outputTokens: number;
  costUsd: number;
  cacheHit: boolean;
};

const sessionKey = "field-notes-telemetry-session";
export const telemetryEventName = "field-notes:telemetry";
let cachedRaw: string | null | undefined;
let cachedSession: SessionTelemetry | null = null;

export function readSessionTelemetry() {
  try {
    const raw = sessionStorage.getItem(sessionKey);
    if (raw === cachedRaw) {
      return cachedSession;
    }

    cachedRaw = raw;
    cachedSession = raw ? (JSON.parse(raw) as SessionTelemetry) : null;
    return cachedSession;
  } catch {
    return null;
  }
}

export function recordSessionTelemetry(sample: TelemetrySample) {
  const current = readSessionTelemetry();
  const next: SessionTelemetry = {
    answers: (current?.answers ?? 0) + 1,
    lastLatencyMs: sample.latencyMs,
    outputTokens: (current?.outputTokens ?? 0) + sample.outputTokens,
    costUsd: (current?.costUsd ?? 0) + sample.costUsd,
    cacheHit: sample.cacheHit,
  };

  cachedRaw = JSON.stringify(next);
  cachedSession = next;
  sessionStorage.setItem(sessionKey, cachedRaw);
  window.dispatchEvent(new CustomEvent<SessionTelemetry>(telemetryEventName, { detail: next }));

  void fetch("/api/telemetry", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(sample),
    keepalive: true,
  }).catch(() => undefined);

  return next;
}
