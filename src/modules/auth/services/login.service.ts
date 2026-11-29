import "server-only";

import { getSequelize } from "@/lib/db/sequelize";
import { User } from "@/lib/db/models";
import { createSessionInTransaction, type SessionGrant } from "@/modules/auth/services/session.service";
import { hashPassword, verifyPassword } from "@/modules/auth/security/password";
import { loginSchema, type LoginInput } from "@/modules/auth/validation/auth.schema";

type DummyHashGlobal = typeof globalThis & { sprintProDummyPasswordHash?: Promise<string> };
const INVALID_ACCOUNT_SENTINEL = "sprintpro-invalid-account-verification-sentinel";

function getDummyPasswordHash(): Promise<string> {
  const globalWithHash = globalThis as DummyHashGlobal;
  globalWithHash.sprintProDummyPasswordHash ??= hashPassword(INVALID_ACCOUNT_SENTINEL);
  return globalWithHash.sprintProDummyPasswordHash;
}

export type LoginResult = { status: "invalid" } | { status: "authenticated"; grant: SessionGrant };

export async function loginUser(input: LoginInput): Promise<LoginResult> {
  const validated = loginSchema.parse(input);
  const sequelize = getSequelize();
  const user = await User.findOne({ where: { email: validated.email } });

  if (!user) {
    await verifyPassword(validated.password, await getDummyPasswordHash());
    return { status: "invalid" };
  }

  const passwordMatches = await verifyPassword(validated.password, user.passwordHash);
  if (!passwordMatches || !user.emailVerifiedAt) return { status: "invalid" };

  const grant = await sequelize.transaction((transaction) =>
    createSessionInTransaction(user.id, validated.rememberMe, transaction),
  );
  return { status: "authenticated", grant };
}
