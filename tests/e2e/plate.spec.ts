import { expect, test } from "@playwright/test";

test("Plate IV deep-link lands correctly with desktop pin active", async ({ page }) => {
  const viewport = page.viewportSize();
  test.skip(!viewport || viewport.width < 1024, "desktop pin choreography starts at 1024px");

  await page.goto("/#plate-iv");
  await page.waitForLoadState("networkidle");

  const delta = await page.evaluate(() => {
    const section = document.getElementById("plate-iv");
    return section ? Math.abs(window.scrollY - section.offsetTop) : 9999;
  });
  expect(delta).toBeLessThanOrEqual(8);

  await expect(page.locator("#plate-iv [data-testid='specimen-pin']")).toHaveCSS("position", "sticky");
});

test("/specimens/roomshare renders the validated frontmatter fields", async ({ page }) => {
  await page.goto("/specimens/roomshare");

  await expect(page.getByRole("heading", { level: 1, name: "RoomShare" })).toBeVisible();
  await expect(page.getByText("Habitatio communis")).toBeVisible();
  await expect(page.getByText("A room-sharing platform with semantic search and contact-first booking.")).toBeVisible();
  await expect(page.getByText("Next.js · Supabase · PostGIS · pgvector · Stripe · Playwright")).toBeVisible();
  await expect(page.getByText("B — Nervous system · pgvector semantic search")).toBeVisible();
  await expect(page.getByText("p95 search latency")).toBeVisible();
  await expect(page.locator(".count-up__value").first()).toContainText("—");
});

test("missing live specimen link renders no dead Visit the habitat control", async ({ page }) => {
  await page.goto("/specimens/roomshare");

  await expect(page.getByRole("link", { name: "Visit the habitat" })).toHaveCount(0);
});
