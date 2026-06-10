import { expect, test } from "@playwright/test";

test.describe("responsive polish", () => {
  test("390x844 notebook view uses mobile surfaces", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    await expect(page.locator(".chart-strip")).toBeVisible();
    await expect(page.locator(".chart-desktop")).toBeHidden();
    await expect(page.getByRole("navigation", { name: "Mobile section navigation" })).toBeVisible();

    await page.getByRole("button", { name: "Ask the Scribe" }).click();
    const drawerBox = await page.getByRole("dialog", { name: "Ask the Scribe" }).boundingBox();
    expect(drawerBox?.width).toBeCloseTo(390, 0);
    expect(drawerBox?.height ?? 0).toBeGreaterThan(620);
  });

  test("320px width has no horizontal overflow", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 844 });
    await page.goto("/");

    const overflow = await page.evaluate(() =>
      Math.max(
        document.documentElement.scrollWidth - document.documentElement.clientWidth,
        document.body.scrollWidth - document.body.clientWidth,
      ),
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });
});
