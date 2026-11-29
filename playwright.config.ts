import { loadEnvConfig } from "@next/env";
import { defineConfig, devices } from "@playwright/test";

loadEnvConfig(process.cwd(), true);

const testDatabaseUrl = process.env.TEST_DATABASE_URL;
if (!testDatabaseUrl) throw new Error("E2E tests require TEST_DATABASE_URL.");

const testUrl = new URL(testDatabaseUrl);
const localHosts = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);
if (!localHosts.has(testUrl.hostname.toLowerCase()) || decodeURIComponent(testUrl.pathname.slice(1)) !== "sprintpro_test") {
  throw new Error("E2E tests require a local PostgreSQL database named sprintpro_test.");
}

function destination(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return `${url.protocol}//${url.hostname.toLowerCase()}:${url.port || "default"}${url.pathname}`;
  } catch {
    return "invalid";
  }
}

const destinationKey = destination(testDatabaseUrl);
if (destinationKey === destination(process.env.DATABASE_URL) || destinationKey === destination(process.env.DATABASE_URL_DIRECT)) {
  throw new Error("E2E TEST_DATABASE_URL must be separate from DATABASE_URL and DATABASE_URL_DIRECT.");
}

export default defineConfig({
  testDir: "./tests/e2e",
  globalSetup: "./tests/e2e/global-setup.ts",
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  use: { ...devices["Desktop Chrome"], baseURL: "http://127.0.0.1:3101", trace: "retain-on-failure" },
});
