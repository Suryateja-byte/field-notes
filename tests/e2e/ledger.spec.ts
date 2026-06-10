import { expect, test, type Page } from "@playwright/test";

const sessionId = "22222222-2222-4222-8222-222222222222";

function sse(events: { event: string; data: unknown }[]) {
  return events.map((item) => `event: ${item.event}\ndata: ${JSON.stringify(item.data)}\n\n`).join("");
}

async function seedSession(page: Page) {
  await page.addInitScript((id) => {
    window.sessionStorage.setItem("field-notes-session-id", id);
  }, sessionId);
}

async function openLedger(page: Page) {
  // Below 1024px the Ledger correctly starts collapsed (ERRATA E1) and the
  // modal Scribe drawer covers its tab, so leave the conversation first.
  if (await page.getByRole("dialog", { name: "Ask the Scribe" }).isVisible()) {
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "Ask the Scribe" })).toBeHidden();
  }

  const ledger = page.locator(".telemetry-ledger");
  if (!(await ledger.isVisible())) {
    await page.getByRole("button", { name: "LEDGER" }).click();
  }
  await expect(ledger).toBeVisible();
  return ledger;
}

async function ask(page: Page, question: string) {
  await page.getByRole("button", { name: "Ask the Scribe" }).click();
  await page.locator("#scribe-question").fill(question);
  await page.locator("#scribe-question").press("Enter");
}

test("fleet-average fallback when GET empty shows dashes", async ({ page }) => {
  await page.route("**/api/telemetry", async (route) => {
    if (route.request().method() === "GET") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ answers: 0, avgLatencyMs: null, costUsd: null, cacheHitRate: null }),
      });
      return;
    }

    await route.fulfill({ status: 204, body: "" });
  });

  await page.goto("/");
  const ledger = await openLedger(page);

  await expect(ledger).toContainText("TELEMETRY");
  await expect(ledger).toContainText("FLEET AVERAGE");
  await expect(ledger.locator("dd").filter({ hasText: "—" }).first()).toBeVisible();
});

test("session values override after mocked answer", async ({ page }) => {
  await seedSession(page);
  let postedTelemetry: unknown = null;

  await page.route("**/api/telemetry", async (route) => {
    if (route.request().method() === "GET") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ answers: 0, avgLatencyMs: null, costUsd: null, cacheHitRate: null }),
      });
      return;
    }

    postedTelemetry = route.request().postDataJSON();
    await route.fulfill({ status: 204, body: "" });
  });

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
          data: { latencyMs: 1840, outputTokens: 1312, costUsd: 0.0041, cacheHit: true },
        },
      ]),
    });
  });

  await page.goto("/");
  await ask(page, "How does RoomShare's search work?");
  await expect(page.getByText("1.84 s · 1312 tokens · $0.0041")).toBeVisible();

  const ledger = await openLedger(page);
  await expect(ledger).toContainText("1.84 s");
  await expect(ledger).toContainText("1,312");
  await expect(ledger).toContainText("$0.0041");
  await expect(ledger).toContainText("HIT");

  await expect.poll(() => (postedTelemetry as { outputTokens?: number } | null)?.outputTokens).toBe(1312);
});
