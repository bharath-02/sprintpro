import "server-only";

import { UniqueConstraintError } from "sequelize";

import { getAuthEnv } from "@/lib/config/env";
import { getSequelize } from "@/lib/db/sequelize";
import { Company, CompanyMembership, EmailVerificationToken, User } from "@/lib/db/models";
import { createRawToken, hashToken } from "@/modules/auth/security/token";
import { hashPassword } from "@/modules/auth/security/password";
import type { EmailProvider } from "@/modules/auth/ports/email-provider";
import { registrationSchema, type RegistrationInput } from "@/modules/auth/validation/auth.schema";

export const EMAIL_VERIFICATION_TOKEN_LIFETIME_MS = 30 * 60 * 1000;

export type RegistrationResult = { status: "accepted" };

function buildVerificationUrl(rawToken: string): string {
  const env = getAuthEnv();
  const url = new URL("/verify-email", env.APP_BASE_URL ?? "http://localhost:3000");
  url.hash = new URLSearchParams({ token: rawToken }).toString();
  return url.toString();
}

export async function registerUser(input: RegistrationInput, emailProvider: EmailProvider): Promise<RegistrationResult> {
  const validated = registrationSchema.parse(input);
  const sequelize = getSequelize();
  const passwordHash = await hashPassword(validated.password);
  const rawToken = createRawToken();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + EMAIL_VERIFICATION_TOKEN_LIFETIME_MS);

  try {
    await sequelize.transaction(async (transaction) => {
      const user = await User.create(
        { fullName: validated.fullName, email: validated.email, passwordHash, emailVerifiedAt: null },
        { transaction },
      );
      const company = await Company.create({ name: validated.companyName }, { transaction });
      await CompanyMembership.create(
        { companyId: company.id, userId: user.id, role: "OWNER" },
        { transaction },
      );
      await EmailVerificationToken.create(
        { userId: user.id, tokenHash: hashToken(rawToken), expiresAt, consumedAt: null },
        { transaction },
      );

      return { recipient: user.email, fullName: user.fullName };
    });
  } catch (error) {
    if (error instanceof UniqueConstraintError) return { status: "accepted" };
    throw error;
  }

  try {
    await emailProvider.sendVerificationEmail({
      recipient: validated.email,
      fullName: validated.fullName,
      verificationUrl: buildVerificationUrl(rawToken),
      expiresAt,
    });
  } catch {
    // Keep the account and token; the generic response and resend path are unchanged.
  }

  return { status: "accepted" };
}
