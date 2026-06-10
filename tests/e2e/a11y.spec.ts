import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function expectNoSeriousA11yViolations(page: Page) {
  const results = await new AxeBuilder({ page }).analyze();
  const blocking = results.violations.filter((violation) =>
    violation.impact === "serious" || violation.impact === "critical",
  );
  expect(blocking).toEqual([]);
}

test("home has zero serious or critical axe violations", async ({ page }) => {
  await page.goto("/");
  await expectNoSeriousA11yViolations(page);
});

test("RoomShare specimen route has zero serious or critical axe violations", async ({ page }) => {
  await page.goto("/specimens/roomshare");
  await expectNoSeriousA11yViolations(page);
});

test("open Scribe state has zero serious or critical axe violations", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Ask the Scribe" }).click();
  await expect(page.getByRole("dialog", { name: "Ask the Scribe" })).toBeVisible();
  await expectNoSeriousA11yViolations(page);
});
