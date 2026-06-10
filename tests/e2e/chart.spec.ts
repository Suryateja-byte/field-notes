import { expect, test, type Page } from "@playwright/test";

function chartSurface(page: Page) {
  const viewport = page.viewportSize();
  return viewport && viewport.width < 768 ? page.getByTestId("chart-strip") : page.getByTestId("chart-desktop");
}

test("desktop chart islands are focusable in route order and Enter navigates", async ({ page }) => {
  const viewport = page.viewportSize();
  test.skip(!viewport || viewport.width < 768, "desktop chart starts at tablet width");

  await page.goto("/");
  await page.locator("#chart").scrollIntoViewIfNeeded();

  const islands = page.getByTestId("chart-desktop").locator('[data-chart-island-link="true"]');
  await expect(islands).toHaveCount(4);
  await expect(islands.nth(0)).toHaveAttribute("aria-label", "RoomShare chart island");
  await expect(islands.nth(1)).toHaveAttribute("aria-label", "DependencyRadar chart island");
  await expect(islands.nth(2)).toHaveAttribute("aria-label", "OPTPal chart island");
  await expect(islands.nth(3)).toHaveAttribute("aria-label", "Production systems, Capital One chart island");

  await islands.nth(0).focus();
  await expect(page.locator(".chart-tooltip")).toContainText("RoomShare");

  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#plate-iii$/);
  // SPEC 6.2: on fine-pointer devices the chart glides to the plate via
  // Lenis (1.1s, power3.inOut) — poll until the scroll settles.
  await expect
    .poll(
      () =>
        page.evaluate(() => {
          const section = document.getElementById("plate-iii");
          return section ? Math.abs(window.scrollY - section.offsetTop) : 9999;
        }),
      { timeout: 4000 },
    )
    .toBeLessThanOrEqual(8);
});

test("desktop chart tooltip appears on hover and focus", async ({ page }) => {
  const viewport = page.viewportSize();
  test.skip(!viewport || viewport.width < 768, "desktop chart starts at tablet width");

  await page.goto("/");
  await page.locator("#chart").scrollIntoViewIfNeeded();

  const roomshare = page.getByTestId("chart-desktop").getByRole("link", {
    name: "RoomShare chart island",
  });
  await roomshare.hover();
  await expect(page.locator(".chart-tooltip")).toContainText(
    "A room-sharing platform with semantic search and contact-first booking.",
  );

  await roomshare.focus();
  await expect(page.locator(".chart-tooltip")).toContainText("View Plate III");
});

test("mobile renders the strip map and suppresses the desktop chart", async ({ page }) => {
  const viewport = page.viewportSize();
  test.skip(!viewport || viewport.width >= 768, "strip map is mobile-only");

  await page.goto("/");
  await page.locator("#chart").scrollIntoViewIfNeeded();

  await expect(page.getByTestId("chart-strip")).toBeVisible();
  await expect(page.getByTestId("chart-desktop")).toBeHidden();
});

test("chart scale bar and specimen index are visible", async ({ page }) => {
  await page.goto("/");
  await page.locator("#chart").scrollIntoViewIfNeeded();

  const surface = chartSurface(page);
  await expect(surface.locator("text=COSINE DISTANCE")).toBeVisible();
  await expect(surface.locator("text=0 — 0.25 — 0.5")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Index of specimens" })).toBeVisible();
  await expect(page.getByRole("link", { name: /RoomShare · Habitatio communis/ })).toBeVisible();
});
