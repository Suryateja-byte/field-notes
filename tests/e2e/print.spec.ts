import { expect, test } from "@playwright/test";

test("print media hides furniture and keeps journal text", async ({ page }) => {
  await page.goto("/");
  await page.emulateMedia({ media: "print" });

  await expect(page.getByRole("heading", { name: "FIELD NOTES FROM LATENT SPACE" })).toBeVisible();

  const display = await page.evaluate(() => ({
    runningHead: getComputedStyle(document.querySelector(".running-head") as HTMLElement).display,
    scribe: getComputedStyle(document.querySelector(".scribe-affordance") as HTMLElement).display,
    ledger: getComputedStyle(document.querySelector(".telemetry-ledger-shell") as HTMLElement).display,
    frame: getComputedStyle(document.querySelector(".page-frame") as HTMLElement).display,
    linkAfter: getComputedStyle(document.querySelector('a[href="#chart"]') as HTMLElement, "::after").content,
  }));

  expect(display.runningHead).toBe("none");
  expect(display.scribe).toBe("none");
  expect(display.ledger).toBe("none");
  expect(display.frame).toBe("none");
  expect(display.linkAfter.includes("#chart") || display.linkAfter.includes("attr(href)")).toBe(true);
});
