/* eslint @typescript-eslint/no-require-imports: "off" -- next/jest configuration uses CommonJS. */
const nextJest = require("next/jest");

const createJestConfig = nextJest({ dir: "./" });

module.exports = createJestConfig({
  testEnvironment: "node",
  testMatch: ["<rootDir>/src/**/*.test.ts"],
  roots: ["<rootDir>/src"],
  modulePathIgnorePatterns: ["<rootDir>/.next/"],
  setupFiles: ["<rootDir>/jest.setup.cjs"],
  maxWorkers: 1,
});
