/* eslint @typescript-eslint/no-require-imports: "off" -- next/jest configuration uses CommonJS. */
const nextJest = require("next/jest");

const createJestConfig = nextJest({ dir: "./" });

module.exports = createJestConfig({
  testEnvironment: "node",
  testMatch: ["<rootDir>/tests/integration/**/*.integration.test.ts"],
  roots: ["<rootDir>/tests/integration"],
  modulePathIgnorePatterns: ["<rootDir>/.next/"],
  setupFiles: ["<rootDir>/jest.integration.setup.cjs"],
  maxWorkers: 1,
  testTimeout: 30_000,
});
