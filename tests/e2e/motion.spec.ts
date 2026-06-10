import { expect, test } from "@playwright/test";

test.describe("reduced motion", () => {
  test("specimen sections are unpinned with anatomy labels visible and no loops running", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.locator("#plate-iii").scrollIntoViewIfNeeded();

    const metrics = await page.locator("[data-testid='specimen-roomshare']").evaluate((section) => {
      const pin = section.querySelector<HTMLElement>("[data-testid='specimen-pin']");
      const flat = section.querySelector<HTMLElement>(".exploded-diagram__flat");
      const parts = section.querySelector<HTMLElement>(".exploded-diagram__parts");
      const labels = [...section.querySelectorAll<SVGGElement>("[data-anatomy-label]")];

      return {
        height: section.getBoundingClientRect().height,
        viewport: window.innerHeight,
        minHeight: getComputedStyle(section).minHeight,
        pinPosition: pin ? getComputedStyle(pin).position : "",
        flatDisplay: flat ? getComputedStyle(flat).display : "",
        partsDisplay: parts ? getComputedStyle(parts).display : "",
        labelOpacity: labels.map((label) => getComputedStyle(label).opacity),
      };
    });

    expect(metrics.pinPosition).toBe("static");
    expect(metrics.minHeight).not.toBe("220vh");
    expect(metrics.height).toBeLessThan(metrics.viewport * 2.2);
    expect(metrics.flatDisplay).not.toBe("none");
    expect(metrics.partsDisplay).toBe("none");
    expect(metrics.labelOpacity).toEqual(["1", "1", "1", "1"]);

    await expect(page.locator("[data-testid='specimen-roomshare'] [data-anatomy-label]").first()).toBeVisible();

    const runningAnimations = await page.evaluate(() =>
      document
        .getAnimations()
        .filter(
          (animation) =>
            animation.playState === "running" && animation.effect?.getTiming().iterations === Infinity,
        ).length,
    );
    expect(runningAnimations).toBe(0);
  });
});
