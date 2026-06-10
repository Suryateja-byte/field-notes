import { expect, test } from "@playwright/test";

test("ToC opens, traps, closes, and restores focus", async ({ page }) => {
  await page.goto("/");
  const index = page.getByRole("button", { name: "INDEX" });
  await index.click();

  const dialog = page.getByRole("dialog", { name: "Index" });
  await expect(dialog).toBeVisible();
  const close = page.getByRole("button", { name: "Close index" });
  const firstPlate = page.locator(".toc-overlay__list a").first();
  const lastPlate = page.locator(".toc-overlay__list a").last();
  await expect(close).toBeFocused();

  await page.keyboard.press("Shift+Tab");
  await expect(lastPlate).toBeFocused();

  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();

  await page.keyboard.press("Tab");
  await expect(firstPlate).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(index).toBeFocused();
});

test("ToC anchors land on the selected plate", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "INDEX" }).click();
  // SPEC 5.2: entries stagger-fade-up 30px on open. Let the entrance settle
  // before clicking — while rows are still translating past each other a
  // click can land on a neighboring plate's link.
  await page
    .locator(".toc-overlay__list li")
    .last()
    .evaluate((el) => Promise.all(el.getAnimations().map((animation) => animation.finished)));
  await page.locator('.toc-overlay__list a[href="#plate-ii"]').click();
  await page.waitForTimeout(250);

  const delta = await page.evaluate(() => {
    const section = document.getElementById("plate-ii");
    return section ? Math.abs(window.scrollY - section.offsetTop) : 9999;
  });

  expect(delta).toBeLessThanOrEqual(8);
});

test("desktop running head updates current plate label", async ({ page }) => {
  const viewport = page.viewportSize();
  test.skip(!viewport || viewport.width < 1024, "desktop plate label is hidden below 1024px");

  await page.goto("/");
  await page.evaluate(() => {
    const section = document.getElementById("plate-iii");
    if (section) {
      window.scrollTo(0, section.offsetTop + 200);
    }
  });
  await expect(page.locator(".running-head__plate")).toContainText("PLATE III · SPECIMEN");
});

test("mobile bookmark bar hides on scroll down and returns on scroll up", async ({ page }) => {
  const viewport = page.viewportSize();
  test.skip(!viewport || viewport.width >= 768, "bookmark bar is mobile-only");

  await page.goto("/");
  const bar = page.getByRole("navigation", { name: "Mobile section navigation" });
  await expect(bar).toBeVisible();

  await page.evaluate(() => window.scrollTo(0, 700));
  await expect(bar).toHaveClass(/bookmark-bar--hidden/);

  await page.evaluate(() => window.scrollTo(0, 100));
  await expect(bar).not.toHaveClass(/bookmark-bar--hidden/);
});
