import "server-only";

import { getAuthEnv } from "@/lib/config/env";
import type { EmailProvider } from "@/modules/auth/ports/email-provider";
import { FakeEmailProvider } from "@/modules/auth/providers/fake-email.provider";
import { LocalPreviewEmailProvider } from "@/modules/auth/providers/local-preview-email.provider";
import { ResendEmailProvider } from "@/modules/auth/providers/resend-email.provider";

const fakeProvider = new FakeEmailProvider();
const localProvider = new LocalPreviewEmailProvider();

export function getEmailProvider(): EmailProvider {
  const env = getAuthEnv();
  const provider = env.EMAIL_PROVIDER ?? (env.NODE_ENV === "development" ? "local" : env.NODE_ENV === "test" ? "fake" : undefined);

  if (!provider) throw new Error("EMAIL_PROVIDER must be explicitly set in production.");

  if (provider === "local") {
    if (env.NODE_ENV !== "development") throw new Error("Local email previews are only available in development.");
    return localProvider;
  }
  if (provider === "fake") {
    if (env.NODE_ENV === "production") throw new Error("The fake email provider is unavailable in production.");
    return fakeProvider;
  }
  if (!env.RESEND_API_KEY || !env.EMAIL_FROM) throw new Error("Resend is not configured.");
  return new ResendEmailProvider(env.RESEND_API_KEY, env.EMAIL_FROM);
}
