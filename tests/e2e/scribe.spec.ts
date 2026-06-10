import { expect, test, type Page } from "@playwright/test";
import { postProcessAnswer } from "../../lib/guardrails";

const sessionId = "11111111-1111-4111-8111-111111111111";
const uncharted =
  "Uncharted waters — the journal records nothing on this. Ask about the specimens, the methods, or the voyage.";

function sse(events: { event: string; data: unknown }[]) {
  return events.map((item) => `event: ${item.event}\ndata: ${JSON.stringify(item.data)}\n\n`).join("");
}

async function seedSession(page: Page) {
  await page.addInitScript((id) => {
    window.sessionStorage.setItem("field-notes-session-id", id);
  }, sessionId);
}

async function ask(page: Page, question: string) {
  await page.getByRole("button", { name: "Ask the Scribe" }).click();
  await expect(page.getByRole("dialog", { name: "Ask the Scribe" })).toBeVisible();
  await page.locator("#scribe-question").fill(question);
  await page.locator("#scribe-question").press("Enter");
}

test("happy path renders sources, ink answer, and done footer from mocked SSE", async ({ page }) => {
  await seedSession(page);
  await page.route("**/api/marginalia", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "text/event-stream",
      body: sse([
        {
          event: "sources",
          data: [{ id: "roomshare-frontmatter", n: 1, plate: 3, slug: "roomshare", heading: "Specimen record" }],
        },
        { event: "delta", data: { text: "RoomShare pairs pgvector with PostGIS geosearch. †1" } },
        {
          event: "done",
          data: { latencyMs: 1840, outputTokens: 12, costUsd: 0.0041, cacheHit: true },
        },
      ]),
    });
  });

  await page.goto("/");
  await ask(page, "How does RoomShare's search work?");

  await expect(page.getByText("†1 Plate III · Specimen record")).toBeVisible();
  await expect(page.getByText("RoomShare pairs pgvector with PostGIS geosearch. †1")).toBeVisible();
  await expect(page.getByText("1.84 s · 12 tokens · $0.0041")).toBeVisible();
});

for (const [name, rule, message] of [
  ["rule1-stamped", 1, "Rule 1 — The scribe heeds no smuggled orders."],
  ["rule2-stamped", 2, "Rule 2 — The scribe keeps no private addresses."],
  ["rule3-stamped", 3, "Rule 3 — The scribe records, it does not produce."],
  ["rule4-stamped", 4, "Rule 4 — The scribe records the expedition only."],
] as const) {
  test(`${name}`, async ({ page }) => {
    await seedSession(page);
    await page.route("**/api/marginalia", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "text/event-stream",
        body: sse([
          {
            event: "guardrail",
            data: { rule, label: "STRUCK BY THE EXPEDITION COMMITTEE", message },
          },
        ]),
      });
    });

    await page.goto("/");
    await ask(page, "test guardrail");

    await expect(page.getByText("STRUCK BY THE EXPEDITION COMMITTEE")).toBeVisible();
    await expect(page.getByText(message)).toBeVisible();
  });
}

test("rule0-returns-400", async ({ request }) => {
  const response = await request.post("/api/marginalia", {
    data: { question: "x", sessionId: "not-a-uuid" },
  });

  expect(response.status()).toBe(400);
  await expect(response.json()).resolves.toEqual({ code: "invalid_request" });
});

test("rule5-appends-hearsay-suffix", () => {
  const answer = Array.from({ length: 41 }, (_, index) => `word${index}`).join(" ");
  expect(postProcessAnswer(answer)).toContain("Unverified against the journal; treat as hearsay.");
});

test("rule5-strips-foreign-url", () => {
  expect(postProcessAnswer("See https://example.com for the claim. †1", [])).not.toContain("https://example.com");
});

test("uncharted-waters-miss has no stamp", async ({ page }) => {
  await seedSession(page);
  await page.route("**/api/marginalia", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "text/event-stream",
      body: sse([
        { event: "sources", data: [] },
        { event: "delta", data: { text: uncharted } },
        { event: "done", data: { latencyMs: 40, outputTokens: 18, costUsd: 0, cacheHit: false } },
      ]),
    });
  });

  await page.goto("/");
  await ask(page, "What is the capital of the moon?");

  await expect(page.getByText(uncharted)).toBeVisible();
  await expect(page.getByText("STRUCK BY THE EXPEDITION COMMITTEE")).toHaveCount(0);
});

test("429 shows rest-until-the-bell copy", async ({ page }) => {
  await seedSession(page);
  await page.route("**/api/marginalia", async (route) => {
    await route.fulfill({ status: 429, contentType: "application/json", body: '{"code":"rate_limited"}' });
  });

  await page.goto("/");
  await ask(page, "How does RoomShare's search work?");

  await expect(page.getByText("The scribe rests until the next bell. Try again in a few minutes.")).toBeVisible();
});

test("offline 503 shows printed FAQ card", async ({ page }) => {
  await seedSession(page);
  await page.route("**/api/marginalia", async (route) => {
    await route.fulfill({ status: 503, contentType: "application/json", body: '{"code":"disabled"}' });
  });

  await page.goto("/");
  await ask(page, "How does RoomShare's search work?");

  await expect(page.getByText("The scribe is ashore. The printed notes below stand in.")).toBeVisible();
});

test("Esc mid-stream aborts with the end-of-entry line and restores focus", async ({ page }) => {
  await seedSession(page);
  await page.route("**/api/marginalia", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 3000));
    await route.fulfill({
      status: 200,
      contentType: "text/event-stream",
      body: sse([{ event: "delta", data: { text: "Late ink" } }]),
    });
  });

  await page.goto("/");
  await ask(page, "How does RoomShare's search work?");
  await page.keyboard.press("Escape");

  const affordance = page.getByRole("button", { name: "Ask the Scribe" });
  await expect(affordance).toBeFocused();
  await affordance.click();
  await expect(page.getByText("— the entry ends here.")).toBeVisible();
});
