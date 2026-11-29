import "server-only";
import { z } from "zod";

const postgresUrlSchema = z
  .string()
  .url()
  .refine((value) => value.startsWith("postgres://") || value.startsWith("postgresql://"), {
    message: "Must be a PostgreSQL connection URL",
  });

const serverEnvSchema = z.object({
  DATABASE_URL: postgresUrlSchema,
});

export function getServerEnv() {
  return serverEnvSchema.parse({
    DATABASE_URL: process.env.DATABASE_URL,
  });
}

export function getDirectDatabaseUrl(): string {
  return postgresUrlSchema.parse(process.env.DATABASE_URL_DIRECT);
}
