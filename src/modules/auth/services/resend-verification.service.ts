import "server-only";

import { getAuthEnv } from "@/lib/config/env";
import { getSequelize } from "@/lib/db/sequelize";
import { EmailVerificationToken, User } from "@/lib/db/models";
import type { EmailProvider } from "@/modules/auth/ports/email-provider";
import { createRawToken, hashToken } from "@/modules/auth/security/token";
import { EMAIL_VERIFICATION_TOKEN_LIFETIME_MS } from "@/modules/auth/services/registration.service";

export type ResendVerificationResult = { status: "accepted" };

function buildVerificationUrl(rawToken: string): string {
  const env = getAuthEnv();
  const url = new URL("/verify-email", env.APP_BASE_URL ?? "http://localhost:3000");
  url.hash = new URLSearchParams({ token: rawToken }).toString();
  return url.toString();
}

export async function resendVerification(email: string, emailProvider: EmailProvider): Promise<ResendVerificationResult> {
  const sequelize = getSequelize();
  const user = await User.findOne({ where: { email } });
  if (!user || user.emailVerifiedAt) return { status: "accepted" };

  const rawToken = createRawToken();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + EMAIL_VERIFICATION_TOKEN_LIFETIME_MS);
  const created = await sequelize.transaction(async (transaction) => {
    const lockedUser = await User.findByPk(user.id, { transaction, lock: transaction.LOCK.UPDATE });
    if (!lockedUser || lockedUser.emailVerifiedAt) return null;

    await EmailVerificationToken.update(
      { consumedAt: now },
      { where: { userId: lockedUser.id, consumedAt: null }, transaction },
    );
    await EmailVerificationToken.create(
      { userId: lockedUser.id, tokenHash: hashToken(rawToken), expiresAt, consumedAt: null },
      { transaction },
    );
    return { recipient: lockedUser.email, fullName: lockedUser.fullName };
  });

  if (created) {
    try {
      await emailProvider.sendVerificationEmail({
        recipient: created.recipient,
        fullName: created.fullName,
        verificationUrl: buildVerificationUrl(rawToken),
        expiresAt,
      });
    } catch {
      // The account remains recoverable; a later resend request creates a new token.
    }
  }

  return { status: "accepted" };
}
