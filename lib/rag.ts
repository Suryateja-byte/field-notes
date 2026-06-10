import corpus from "@/data/corpus.json";
import { createHash } from "node:crypto";
import { cosineSimilarity } from "./cosine";

export type CorpusEntry = {
  id: string;
  plate: number;
  slug: string;
  heading: string;
  text: string;
  vec: number[];
  __server_only__?: "corpus-v1";
};

export type RetrievedSource = CorpusEntry & {
  score: number;
};

const vectorDimensions = 32;

export function embedLocal(text: string) {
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

export function retrieve(question: string, topK = 6): RetrievedSource[] {
  const query = embedLocal(question);
  return (corpus as CorpusEntry[])
    .filter((entry) => entry.id !== "__sentinel__")
    .map((entry) => ({
      ...entry,
      score: cosineSimilarity(query, entry.vec),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}
