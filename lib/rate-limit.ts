type Bucket = {
  count: number;
  resetAt: number;
};

const buckets = new Map<string, Bucket>();

function hit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const current = buckets.get(key);

  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  current.count += 1;
  return current.count <= limit;
}

export function checkMarginaliaRateLimit(sessionId: string, ip: string) {
  const day = 24 * 60 * 60 * 1000;
  const tenMinutes = 10 * 60 * 1000;

  return (
    hit(`session:${sessionId}:${ip}`, 8, tenMinutes) &&
    hit(`ip:${ip}`, 60, day) &&
    hit("global", 800, day)
  );
}

export function checkCorrespondenceRateLimit(ip: string) {
  const day = 24 * 60 * 60 * 1000;
  return hit(`correspond:${ip}`, 3, day);
}
