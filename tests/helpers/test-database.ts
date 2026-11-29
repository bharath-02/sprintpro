const testUrl = process.env.TEST_DATABASE_URL;
if (!testUrl) throw new Error("Database tests require TEST_DATABASE_URL.");

const parsed = new URL(testUrl);
const localHosts = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);
if (!localHosts.has(parsed.hostname.toLowerCase()) || decodeURIComponent(parsed.pathname.slice(1)) !== "sprintpro_test") {
  throw new Error("Database tests require a local PostgreSQL database named sprintpro_test.");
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

const testDestination = destination(testUrl);
if (testDestination === destination(process.env.DATABASE_URL) || testDestination === destination(process.env.DATABASE_URL_DIRECT)) {
  throw new Error("TEST_DATABASE_URL must be separate from DATABASE_URL and DATABASE_URL_DIRECT.");
}

export const TEST_DATABASE_NAME = "sprintpro_test";
