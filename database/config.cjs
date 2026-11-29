/* eslint @typescript-eslint/no-require-imports: "off" -- Sequelize CLI loads CommonJS config. */
const { loadEnvConfig } = require("@next/env");

loadEnvConfig(process.cwd());

const commonOptions = {
  dialect: "postgres",
  logging: false,
};

module.exports = {
  development: { ...commonOptions, url: process.env.DATABASE_URL_DIRECT },
  test: { ...commonOptions, url: process.env.TEST_DATABASE_URL },
  production: { ...commonOptions, url: process.env.DATABASE_URL_DIRECT },
};
