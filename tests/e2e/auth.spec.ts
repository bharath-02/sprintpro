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
  await expect(page.getByRole("heading", { name: /welcome back/i })).toBeVisible();
  await expect(page.getByText(`Here’s what’s moving across`, { exact: false })).toBeVisible();
  await expect(page.getByText("Your product portfolio starts here")).toBeVisible();
  await page.getByLabel("Product name").fill("BGOF");
  await page.getByLabel("Description Optional").fill("Payments product workspace");
  await page.getByRole("button", { name: "Create product" }).click();
  await expect(page).toHaveURL(/\/app\/products\/[0-9a-f-]+$/i);
  await expect(page.getByRole("heading", { name: "BGOF" })).toBeVisible();
  await expect(page.getByText("Payments product workspace")).toBeVisible();
  await page.getByRole("link", { name: "All products" }).click();
  await expect(page.getByRole("heading", { name: "Products", exact: false })).toBeVisible();
  await expect(page.getByRole("link", { name: /BGOF/ })).toBeVisible();
});
