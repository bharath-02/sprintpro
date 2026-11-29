/* eslint @typescript-eslint/no-require-imports: "off" -- this standalone server launcher runs as CommonJS. */
const { spawn } = require("node:child_process");
const { loadEnvConfig } = require("@next/env");

process.env.NODE_ENV = "development";
loadEnvConfig(process.cwd(), true);

function destination(value) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return `${url.protocol}//${url.hostname.toLowerCase()}:${url.port || "default"}${url.pathname}`;
  } catch {
    return "invalid";
  }
}

const rawTestUrl = process.env.TEST_DATABASE_URL;
if (!rawTestUrl) throw new Error("E2E server requires TEST_DATABASE_URL.");
const testUrl = new URL(rawTestUrl);
const localHosts = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);
if (
  !/^postgres(?:ql)?:$/.test(testUrl.protocol) ||
  !localHosts.has(testUrl.hostname.toLowerCase()) ||
  decodeURIComponent(testUrl.pathname.slice(1)) !== "sprintpro_test" ||
  destination(rawTestUrl) === destination(process.env.DATABASE_URL) ||
  destination(rawTestUrl) === destination(process.env.DATABASE_URL_DIRECT)
) {
  throw new Error("E2E server requires a separate local PostgreSQL sprintpro_test database.");
}

process.env.DATABASE_URL = rawTestUrl;
process.env.EMAIL_PROVIDER = "fake";
process.env.AUTH_RATE_LIMIT_SECRET ??= "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
process.env.APP_BASE_URL = "http://127.0.0.1:3101";

const child = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "dev", "--hostname", "127.0.0.1", "--port", "3101"],
  { stdio: "inherit", env: process.env },
);

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => child.kill(signal));
}

child.on("exit", (code, signal) => {
  process.exit(signal ? 1 : code ?? 1);
});
