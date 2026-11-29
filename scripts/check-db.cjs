/* eslint @typescript-eslint/no-require-imports: "off" -- This executable is intentionally CommonJS. */
const { loadEnvConfig } = require("@next/env");
const { Sequelize } = require("sequelize");
const { z } = require("zod");

loadEnvConfig(process.cwd());

const databaseUrlSchema = z
  .string()
  .url()
  .refine((value) => value.startsWith("postgres://") || value.startsWith("postgresql://"), {
    message: "Must be a PostgreSQL connection URL",
  });

async function main() {
  const databaseUrl = databaseUrlSchema.parse(process.env.DATABASE_URL);
  const sequelize = new Sequelize(databaseUrl, {
    dialect: "postgres",
    logging: false,
    pool: { max: 1, min: 0, acquire: 10_000, idle: 1_000 },
  });

  try {
    await sequelize.authenticate();
    await sequelize.query("SELECT 1 AS connected");
    console.log("Database connection verified (SELECT 1).");
  } finally {
    await sequelize.close();
  }
}

main().catch((error) => {
  console.error("Database connection verification failed.");
  if (error instanceof z.ZodError) {
    console.error(error.issues.map((issue) => issue.message).join("\n"));
  } else if (error instanceof Error) {
    console.error("Check that DATABASE_URL is correct and the database is reachable.");
  }
  process.exitCode = 1;
});
