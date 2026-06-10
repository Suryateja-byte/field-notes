import { Redis } from "@upstash/redis";

export type TelemetrySample = {
  latencyMs: number;
  outputTokens: number;
  costUsd: number;
  cacheHit: boolean;
};

export type TelemetryAggregate = {
  answers: number;
  avgLatencyMs: number | null;
  costUsd: number | null;
  cacheHitRate: number | null;
};

const memory = new Map<string, number>();
let redis: Redis | null | undefined;

function dayKey() {
  return new Date().toISOString().slice(0, 10);
}

function field(name: string) {
  return `tl:${dayKey()}:${name}`;
}

function getRedis() {
  if (redis !== undefined) {
    return redis;
  }

  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
    redis = null;
    return redis;
  }

  redis = Redis.fromEnv();
  return redis;
}

function readMemory(name: string) {
  return memory.get(field(name)) ?? 0;
}

function incrMemory(name: string, amount: number) {
  const key = field(name);
  memory.set(key, (memory.get(key) ?? 0) + amount);
}

function toNumber(value: unknown) {
  const next = Number(value ?? 0);
  return Number.isFinite(next) ? next : 0;
}

export async function recordTelemetrySample(sample: TelemetrySample) {
  const costMicroUsd = Math.round(sample.costUsd * 1_000_000);
  const store = getRedis();

  if (!store) {
    incrMemory("answers", 1);
    incrMemory("latencyMs", Math.round(sample.latencyMs));
    incrMemory("tokens", Math.round(sample.outputTokens));
    incrMemory("costMicroUsd", costMicroUsd);
    incrMemory("cacheHits", sample.cacheHit ? 1 : 0);
    return;
  }

  const ttlSeconds = 8 * 24 * 60 * 60;
  const keys = ["answers", "latencyMs", "tokens", "costMicroUsd", "cacheHits"] as const;
  const pipeline = store.pipeline();
  pipeline.incrby(field("answers"), 1);
  pipeline.incrby(field("latencyMs"), Math.round(sample.latencyMs));
  pipeline.incrby(field("tokens"), Math.round(sample.outputTokens));
  pipeline.incrby(field("costMicroUsd"), costMicroUsd);
  pipeline.incrby(field("cacheHits"), sample.cacheHit ? 1 : 0);
  keys.forEach((key) => pipeline.expire(field(key), ttlSeconds));
  await pipeline.exec();
}

export async function readTelemetryAggregate(): Promise<TelemetryAggregate> {
  const store = getRedis();

  const [answers, latencyMs, costMicroUsd, cacheHits] = store
    ? await Promise.all([
        store.get(field("answers")).then(toNumber),
        store.get(field("latencyMs")).then(toNumber),
        store.get(field("costMicroUsd")).then(toNumber),
        store.get(field("cacheHits")).then(toNumber),
      ])
    : [
        readMemory("answers"),
        readMemory("latencyMs"),
        readMemory("costMicroUsd"),
        readMemory("cacheHits"),
      ];

  return {
    answers,
    avgLatencyMs: answers > 0 ? latencyMs / answers : null,
    costUsd: answers > 0 ? costMicroUsd / 1_000_000 : null,
    cacheHitRate: answers > 0 ? cacheHits / answers : null,
  };
}
