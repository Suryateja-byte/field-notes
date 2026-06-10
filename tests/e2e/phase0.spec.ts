import { expect, test } from "@playwright/test";

test("hello-world shell renders the masthead", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "FIELD NOTES FROM LATENT SPACE" })).toBeVisible();
  await expect(page.getByText("SURYA KONDA · AI ENGINEER")).toBeVisible();
});

test("styleguide exposes Phase 0 tokens", async ({ page }) => {
  await page.goto("/styleguide");
  await expect(page.getByRole("heading", { name: "FIELD NOTES FROM LATENT SPACE" })).toBeVisible();
  await expect(page.getByText("--paper-0")).toBeVisible();
  await expect(page.getByText("--oxblood-600")).toBeVisible();
});
