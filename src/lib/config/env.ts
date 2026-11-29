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

const positiveInteger = (fallback: number, maximum: number) =>
  z.preprocess(
    (value) => (value === undefined || value === "" ? fallback : value),
    z.coerce.number().int().positive().max(maximum),
  );

const authEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  EMAIL_PROVIDER: z.enum(["local", "fake", "resend"]).optional(),
  RESEND_API_KEY: z.string().min(1).optional(),
  EMAIL_FROM: z.string().email().optional(),
  APP_BASE_URL: z.string().url().optional(),
  AUTH_RATE_LIMIT_SECRET: z.string().regex(/^[0-9a-fA-F]{64}$/, "Must be 32 random bytes encoded as 64 hex characters"),
  AUTH_LOGIN_IP_MAX: positiveInteger(30, 100_000),
  AUTH_LOGIN_IP_WINDOW_SECONDS: positiveInteger(900, 86_400),
  AUTH_LOGIN_IDENTITY_MAX: positiveInteger(10, 100_000),
  AUTH_LOGIN_IDENTITY_WINDOW_SECONDS: positiveInteger(900, 86_400),
  AUTH_REGISTER_IP_MAX: positiveInteger(10, 100_000),
  AUTH_REGISTER_IP_WINDOW_SECONDS: positiveInteger(3_600, 86_400),
  AUTH_VERIFY_IP_MAX: positiveInteger(20, 100_000),
  AUTH_VERIFY_IP_WINDOW_SECONDS: positiveInteger(900, 86_400),
  AUTH_RESEND_IP_MAX: positiveInteger(5, 100_000),
  AUTH_RESEND_IP_WINDOW_SECONDS: positiveInteger(900, 86_400),
  AUTH_RESEND_RECIPIENT_MAX: positiveInteger(3, 100_000),
  AUTH_RESEND_RECIPIENT_WINDOW_SECONDS: positiveInteger(3_600, 86_400),
}).superRefine((env, context) => {
  const provider = env.EMAIL_PROVIDER ?? (env.NODE_ENV === "development" ? "local" : env.NODE_ENV === "test" ? "fake" : undefined);
  if (env.NODE_ENV === "production" && env.EMAIL_PROVIDER !== "resend") {
    context.addIssue({
      code: "custom",
      path: ["EMAIL_PROVIDER"],
      message: "Production must explicitly set EMAIL_PROVIDER=resend.",
    });
  }
  if (env.NODE_ENV === "test" && provider !== "fake") {
    context.addIssue({ code: "custom", path: ["EMAIL_PROVIDER"], message: "Tests must use the fake email provider" });
  }
  if (provider === "resend") {
    if (!env.RESEND_API_KEY) context.addIssue({ code: "custom", path: ["RESEND_API_KEY"], message: "Required for the Resend provider" });
    if (!env.EMAIL_FROM) context.addIssue({ code: "custom", path: ["EMAIL_FROM"], message: "Required for the Resend provider" });
    if (!env.APP_BASE_URL) context.addIssue({ code: "custom", path: ["APP_BASE_URL"], message: "Required for the Resend provider" });
  }
  if (env.NODE_ENV === "production" && env.APP_BASE_URL && !/^https:\/\//i.test(env.APP_BASE_URL)) {
    context.addIssue({ code: "custom", path: ["APP_BASE_URL"], message: "APP_BASE_URL must use HTTPS in production." });
  }
});

export function getServerEnv() {
  if (process.env.NODE_ENV === "test") {
    const testDatabaseUrl = postgresUrlSchema.parse(process.env.TEST_DATABASE_URL);
    const testUrl = new URL(testDatabaseUrl);
    const localHosts = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);
    const databaseName = decodeURIComponent(testUrl.pathname.replace(/^\//, ""));
    if (!localHosts.has(testUrl.hostname.toLowerCase()) || databaseName !== "sprintpro_test") {
      throw new Error("Tests require a local PostgreSQL database named sprintpro_test in TEST_DATABASE_URL.");
    }

    const destination = (value: string | undefined): string | null => {
      if (!value) return null;
      try {
        const url = new URL(value);
        return `${url.protocol}//${url.hostname.toLowerCase()}:${url.port || "default"}${url.pathname}`;
      } catch {
        return "invalid";
      }
    };
    const testDestination = destination(testDatabaseUrl);
    if (testDestination === destination(process.env.DATABASE_URL) || testDestination === destination(process.env.DATABASE_URL_DIRECT)) {
      throw new Error("TEST_DATABASE_URL must be separate from the development and production database URLs.");
    }
    return { DATABASE_URL: testDatabaseUrl };
  }

  return serverEnvSchema.parse({
    DATABASE_URL: process.env.DATABASE_URL,
  });
}

export function getDirectDatabaseUrl(): string {
  return postgresUrlSchema.parse(process.env.DATABASE_URL_DIRECT);
}

export function getAuthEnv() {
  return authEnvSchema.parse(process.env);
}
