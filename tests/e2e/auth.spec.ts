import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";

test("user confirms registration from the fake email provider and receives a session", async ({ page, request }) => {
  const unique = `${Date.now()}-${randomUUID()}@example.test`;
  await page.goto("/signup");
  await page.getByLabel("Full name").fill("E2E Test User");
  await page.getByLabel("Company name").fill(`E2E Company ${unique}`);
  await page.getByLabel("Work email").fill(unique);
  await page.getByLabel("Password", { exact: true }).fill("Correct horse battery staple 27!");
  await page.getByLabel("Confirm password").fill("Correct horse battery staple 27!");
  await page.getByRole("button", { name: "Create your workspace" }).click();
  await expect(page.getByText("Check your inbox.")).toBeVisible({ timeout: 30_000 });

  const inbox = await request.get("/api/dev/emails");
  expect(inbox.ok()).toBeTruthy();
  const previews = await inbox.json() as Array<{ recipient: string; verificationUrl: string }>;
  const email = previews.find((preview) => preview.recipient === unique);
  expect(email).toBeDefined();
  await page.goto(email!.verificationUrl);
  await page.getByRole("button", { name: "Confirm email and continue" }).click();
  await expect(page).toHaveURL(/\/app$/);
  await expect(page.getByRole("heading", { name: /welcome to sprintpro/i })).toBeVisible();
});
