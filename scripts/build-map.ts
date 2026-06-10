import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import { UMAP } from "umap-js";
import { islets } from "../content/islets";
import { nudges, routeOrder } from "../content/chart-config";

const checkOnly = process.argv.includes("--check");
const specimensDir = join(process.cwd(), "content", "specimens");
const mapPath = join(process.cwd(), "data", "map-coords.json");
const generatedAt = "2026-06-09T00:00:00.000Z";
const chartBounds = { minX: 100, maxX: 1100, minY: 140, maxY: 660 };
const vectorDimensions = 32;

type SurveyItem = {
  slug: string;
  kind: "specimen" | "islet";
  title: string;
  binomial?: string;
  plate?: number;
  oneLiner: string;
  embedText: string;
  href?: string;
};

type ChartPoint = SurveyItem & {
  x: number;
  y: number;
  shape: string;
};

function romanAnchor(plate: number) {
  return ["", "i", "ii", "iii", "iv", "v", "vi", "vii", "viii"][plate] ?? "";
}

function loadSpecimens(): SurveyItem[] {
  if (!existsSync(specimensDir)) {
    return [];
  }

  return readdirSync(specimensDir)
    .filter((file) => file.endsWith(".mdx"))
    .sort()
    .map((file) => {
      const parsed = matter(readFileSync(join(specimensDir, file), "utf8"));
      const data = parsed.data as {
        slug: string;
        title: string;
        binomial: string;
        plate: number;
        oneLiner: string;
        embedText: string;
      };

      return {
        slug: data.slug,
        kind: "specimen" as const,
        title: data.title,
        binomial: data.binomial,
        plate: data.plate,
        oneLiner: data.oneLiner,
        embedText: data.embedText,
        href: `#plate-${romanAnchor(data.plate)}`,
      };
    });
}

function surveyItems() {
  const itemMap = new Map<string, SurveyItem>();

  for (const item of loadSpecimens()) {
    itemMap.set(item.slug, item);
  }

  for (const islet of islets) {
    itemMap.set(islet.slug, {
      ...islet,
      kind: "islet",
    });
  }

  return [...routeOrder]
    .map((slug) => itemMap.get(slug))
    .filter((item): item is SurveyItem => Boolean(item));
}

function sourceHashFor(items: SurveyItem[]) {
  return createHash("sha256")
    .update(
      [...items]
        .sort((a, b) => a.slug.localeCompare(b.slug))
        .map((item) => item.embedText.trim())
        .join("\n"),
    )
    .digest("hex");
}

function deterministicVector(text: string) {
  const vector = Array.from({ length: vectorDimensions }, () => 0);
  const tokens = text.toLowerCase().match(/[a-z0-9]+/g) ?? [];

  for (const token of tokens) {
    const digest = createHash("sha256").update(token).digest();
    const dimension = digest[0] % vectorDimensions;
    const sign = digest[1] % 2 === 0 ? 1 : -1;
    const weight = 1 + (digest[2] % 7) / 10;
    vector[dimension] += sign * weight;
  }

  const magnitude = Math.hypot(...vector) || 1;
  return vector.map((value) => value / magnitude);
}

function seededRandom(seed: number) {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let mixed = value;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

function normalizeCoordinates(raw: number[][]) {
  const xs = raw.map(([x]) => x);
  const ys = raw.map(([, y]) => y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const rangeX = maxX - minX || 1;
  const rangeY = maxY - minY || 1;

  return raw.map(([x, y]) => ({
    x: chartBounds.minX + ((x - minX) / rangeX) * (chartBounds.maxX - chartBounds.minX),
    y: chartBounds.minY + ((y - minY) / rangeY) * (chartBounds.maxY - chartBounds.minY),
  }));
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function applyNudges(points: { slug: string; x: number; y: number }[]) {
  return points.map((point) => {
    const nudge = nudges[point.slug] ?? { dx: 0, dy: 0 };
    return {
      ...point,
      x: clamp(point.x + clamp(nudge.dx, -60, 60), chartBounds.minX, chartBounds.maxX),
      y: clamp(point.y + clamp(nudge.dy, -60, 60), chartBounds.minY, chartBounds.maxY),
    };
  });
}

function deOverlap(points: { slug: string; x: number; y: number }[]) {
  const next = points.map((point) => ({ ...point }));

  for (let iteration = 0; iteration < 40; iteration += 1) {
    for (let a = 0; a < next.length; a += 1) {
      for (let b = a + 1; b < next.length; b += 1) {
        const dx = next[b].x - next[a].x;
        const dy = next[b].y - next[a].y;
        const distance = Math.hypot(dx, dy) || 1;

        if (distance >= 90) {
          continue;
        }

        const push = 6;
        const ux = dx / distance;
        const uy = dy / distance;
        next[a].x = clamp(next[a].x - ux * push, chartBounds.minX, chartBounds.maxX);
        next[a].y = clamp(next[a].y - uy * push, chartBounds.minY, chartBounds.maxY);
        next[b].x = clamp(next[b].x + ux * push, chartBounds.minX, chartBounds.maxX);
        next[b].y = clamp(next[b].y + uy * push, chartBounds.minY, chartBounds.maxY);
      }
    }
  }

  return next;
}

function cosineDistance(a: number[], b: number[]) {
  const dot = a.reduce((sum, value, index) => sum + value * (b[index] ?? 0), 0);
  return 1 - dot;
}

function unitsPerCosine(vectors: number[][], points: { x: number; y: number }[]) {
  const pixelDistances: number[] = [];
  const cosineDistances: number[] = [];

  for (let a = 0; a < points.length; a += 1) {
    for (let b = a + 1; b < points.length; b += 1) {
      const cosine = cosineDistance(vectors[a], vectors[b]);
      if (cosine <= 0.0001) {
        continue;
      }

      pixelDistances.push(Math.hypot(points[b].x - points[a].x, points[b].y - points[a].y));
      cosineDistances.push(cosine);
    }
  }

  const pixelMean =
    pixelDistances.reduce((sum, value) => sum + value, 0) / Math.max(1, pixelDistances.length);
  const cosineMean =
    cosineDistances.reduce((sum, value) => sum + value, 0) / Math.max(1, cosineDistances.length);

  return Number((pixelMean / Math.max(0.0001, cosineMean)).toFixed(2));
}

function chartPoints(items: SurveyItem[]): { points: ChartPoint[]; units: number } {
  const vectors = items.map((item) => deterministicVector(item.embedText));
  const raw =
    items.length > 1
      ? new UMAP({
          nComponents: 2,
          nNeighbors: Math.min(4, Math.max(2, items.length - 1)),
          minDist: 0.5,
          spread: 1.2,
          random: seededRandom(0x65787031),
        }).fit(vectors)
      : [[0, 0]];

  const base = normalizeCoordinates(raw).map((point, index) => ({
    slug: items[index].slug,
    ...point,
  }));
  const surveyed = deOverlap(applyNudges(base));

  return {
    units: unitsPerCosine(vectors, surveyed),
    points: items.map((item, index) => ({
      ...item,
      x: Number(surveyed[index].x.toFixed(1)),
      y: Number(surveyed[index].y.toFixed(1)),
      shape: `/engravings/islands/island-${(index % 4) + 1}.svg`,
    })),
  };
}

const items = surveyItems();
const sourceHash = sourceHashFor(items);

if (checkOnly) {
  if (!existsSync(mapPath)) {
    console.warn("WARNING: data/map-coords.json is missing; run pnpm build:map when chart content exists.");
    process.exit(0);
  }

  const current = JSON.parse(readFileSync(mapPath, "utf8")) as { sourceHash?: string };
  if (current.sourceHash !== sourceHash) {
    console.warn(
      `WARNING: map sourceHash mismatch; expected ${sourceHash}, found ${current.sourceHash ?? "missing"}.`,
    );
  } else {
    console.log("map gate passed");
  }
  process.exit(0);
}

const { points, units } = chartPoints(items);

mkdirSync(join(process.cwd(), "data"), { recursive: true });
writeFileSync(
  mapPath,
  `${JSON.stringify(
    {
      generatedAt,
      provider: "local-deterministic",
      model: `field-notes-hash-embedding-${vectorDimensions}`,
      sourceHash,
      unitsPerCosine: units,
      points,
    },
    null,
    2,
  )}\n`,
);

console.log(`wrote data/map-coords.json with ${points.length} points`);
