import { expect, test } from "@playwright/test";
import { buildCorrespondencePayload } from "../../lib/correspondence";

const validLetter = {
  name: "Test Sender",
  email: "sender@example.test",
  letter: "This is a test letter with enough words to pass validation.",
  ship_name: "",
};

test("correspondence payload shape is ready for the Resend adapter", () => {
  process.env.CONTACT_TO_EMAIL = "owner@example.test";
  process.env.CONTACT_FROM_EMAIL = "Field Notes <field@example.test>";

  expect(buildCorrespondencePayload(validLetter)).toEqual({
    from: "Field Notes <field@example.test>",
    to: "owner@example.test",
    replyTo: "sender@example.test",
    subject: "Field notes correspondence from Test Sender",
    text: "From: Test Sender <sender@example.test>\n\nThis is a test letter with enough words to pass validation.",
  });
});

test("sub-3s fills are rejected", async ({ request }, testInfo) => {
  const response = await request.post("/api/correspond", {
    headers: { "x-forwarded-for": `fast-${testInfo.project.name}` },
    data: { ...validLetter, startedAt: Date.now() },
  });

  expect(response.status()).toBe(400);
  await expect(response.json()).resolves.toEqual({ code: "invalid_request" });
});

test("valid correspondence posts in mock mode without live Resend", async ({ request }, testInfo) => {
  const response = await request.post("/api/correspond", {
    headers: { "x-forwarded-for": `valid-${testInfo.project.name}` },
    data: { ...validLetter, startedAt: Date.now() - 4000 },
  });

  expect(response.status()).toBe(200);
  await expect(response.json()).resolves.toEqual({ ok: true, mode: "mock" });
});

test("letter form preserves values on error and shows success on retry", async ({ page }) => {
  let attempt = 0;

  await page.route("**/api/correspond", async (route) => {
    attempt += 1;
    if (attempt === 1) {
      await route.fulfill({ status: 502, contentType: "application/json", body: '{"code":"send_failed"}' });
      return;
    }

    const data = route.request().postDataJSON() as typeof validLetter & { startedAt: number };
    expect(data.name).toBe(validLetter.name);
    expect(data.email).toBe(validLetter.email);
    expect(data.letter).toBe(validLetter.letter);
    expect(data.ship_name).toBe("");
    expect(typeof data.startedAt).toBe("number");
    await route.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true,"mode":"mock"}' });
  });

  await page.goto("/#correspondence");
  await page.locator("#letter-name").fill(validLetter.name);
  await page.locator("#letter-email").fill(validLetter.email);
  await page.locator("#letter-body").fill(validLetter.letter);
  await expect(page.locator("#letter-name")).toHaveValue(validLetter.name);
  await expect(page.locator("#letter-email")).toHaveValue(validLetter.email);
  await expect(page.locator("#letter-body")).toHaveValue(validLetter.letter);
  await page.getByRole("button", { name: "Seal and send" }).click();

  await expect(
    page.getByText("The letter did not send. Write directly: deverakondasuryatheja@gmail.com."),
  ).toBeVisible();
  await expect(page.locator("#letter-body")).toHaveValue(validLetter.letter);

  await page.getByRole("button", { name: "Seal and send" }).click();
  await expect(page.getByText("Posted. Expect a reply within two days.")).toBeVisible();
});
