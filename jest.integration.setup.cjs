/* eslint @typescript-eslint/no-require-imports: "off" -- Jest setup runs as CommonJS. */
const { loadEnvConfig } = require("@next/env");

process.env.NODE_ENV = "development";
loadEnvConfig(process.cwd(), true);
process.env.NODE_ENV = "test";
process.env.EMAIL_PROVIDER = "fake";
process.env.AUTH_RATE_LIMIT_SECRET ??= "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
