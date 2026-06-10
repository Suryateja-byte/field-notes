export function cosineSimilarity(a: number[], b: number[]) {
  let dot = 0;
  let aMag = 0;
  let bMag = 0;

  for (let index = 0; index < Math.max(a.length, b.length); index += 1) {
    const av = a[index] ?? 0;
    const bv = b[index] ?? 0;
    dot += av * bv;
    aMag += av * av;
    bMag += bv * bv;
  }

  if (aMag === 0 || bMag === 0) {
    return 0;
  }

  return dot / Math.sqrt(aMag * bMag);
}
