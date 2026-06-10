import { sendCorrespondenceLetter } from "@/lib/correspondence";
import { checkCorrespondenceRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function invalid() {
  return Response.json({ code: "invalid_request" }, { status: 400 });
}

function parseBody(body: unknown) {
  if (!body || typeof body !== "object") {
    return null;
  }

  const fields = body as {
    name?: unknown;
    email?: unknown;
    letter?: unknown;
    ship_name?: unknown;
    startedAt?: unknown;
  };

  const name = typeof fields.name === "string" ? fields.name.trim() : "";
  const email = typeof fields.email === "string" ? fields.email.trim() : "";
  const letter = typeof fields.letter === "string" ? fields.letter.trim() : "";
  const shipName = typeof fields.ship_name === "string" ? fields.ship_name.trim() : "";
  const startedAt =
    typeof fields.startedAt === "number"
      ? fields.startedAt
      : typeof fields.startedAt === "string"
        ? Number(fields.startedAt)
        : Number.NaN;

  return { name, email, letter, shipName, startedAt };
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return invalid();
  }

  const parsed = parseBody(body);
  if (!parsed) {
    return invalid();
  }

  if (parsed.shipName || !Number.isFinite(parsed.startedAt) || Date.now() - parsed.startedAt < 3000) {
    return invalid();
  }

  if (
    parsed.name.length < 2 ||
    parsed.name.length > 80 ||
    !emailPattern.test(parsed.email) ||
    parsed.letter.length < 10 ||
    parsed.letter.length > 2000
  ) {
    return invalid();
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!checkCorrespondenceRateLimit(ip)) {
    return Response.json({ code: "rate_limited" }, { status: 429 });
  }

  try {
    const result = await sendCorrespondenceLetter({
      name: parsed.name,
      email: parsed.email,
      letter: parsed.letter,
    });
    return Response.json({ ok: true, mode: result.mode });
  } catch {
    return Response.json({ code: "send_failed" }, { status: 502 });
  }
}
