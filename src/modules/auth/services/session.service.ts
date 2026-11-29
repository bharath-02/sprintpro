import "server-only";

import { cookies } from "next/headers";
import { Op, type Transaction } from "sequelize";

import { getAuthEnv } from "@/lib/config/env";
import { getSequelize } from "@/lib/db/sequelize";
import { CompanyMembership, Session, User } from "@/lib/db/models";
import { hashToken, createRawToken } from "@/modules/auth/security/token";
import type { CompanyRole } from "@/modules/companies/models/company-membership.model";

export const NORMAL_SESSION_DURATION_MS = 24 * 60 * 60 * 1000;
export const REMEMBERED_SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000;

export type SessionGrant = { rawToken: string; expiresAt: Date };
export type AuthenticatedPrincipal = {
  user: { id: string; fullName: string; email: string };
  memberships: Array<{ companyId: string; role: CompanyRole }>;
  sessionId: string;
  expiresAt: Date;
};

export async function createSessionInTransaction(
  userId: string,
  rememberMe: boolean,
  transaction: Transaction,
  now = new Date(),
): Promise<SessionGrant> {
  getSequelize();
  const rawToken = createRawToken();
  const expiresAt = new Date(now.getTime() + (rememberMe ? REMEMBERED_SESSION_DURATION_MS : NORMAL_SESSION_DURATION_MS));
  await Session.create(
    { userId, tokenHash: hashToken(rawToken), rememberMe, expiresAt, revokedAt: null },
    { transaction },
  );
  return { rawToken, expiresAt };
}

export async function setSessionCookie(grant: SessionGrant): Promise<void> {
  const env = getAuthEnv();
  const cookieStore = await cookies();
  cookieStore.set(env.NODE_ENV === "production" ? "__Host-sprintpro_session" : "sprintpro_session", grant.rawToken, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: grant.expiresAt,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const env = getAuthEnv();
  const cookieStore = await cookies();
  cookieStore.set(env.NODE_ENV === "production" ? "__Host-sprintpro_session" : "sprintpro_session", "", {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
  });
}

export async function readCurrentPrincipal(): Promise<AuthenticatedPrincipal | null> {
  const cookieStore = await cookies();
  getSequelize();
  const env = getAuthEnv();
  const cookieName = env.NODE_ENV === "production" ? "__Host-sprintpro_session" : "sprintpro_session";
  const rawToken = cookieStore.get(cookieName)?.value;
  if (!rawToken) return null;

  const session = await Session.findOne({
    where: { tokenHash: hashToken(rawToken), revokedAt: null, expiresAt: { [Op.gt]: new Date() } },
  });
  if (!session) return null;

  const user = await User.findOne({ where: { id: session.userId, emailVerifiedAt: { [Op.ne]: null } } });
  if (!user) return null;
  const memberships = await CompanyMembership.findAll({
    where: { userId: user.id },
    attributes: ["companyId", "role"],
  });

  return {
    user: { id: user.id, fullName: user.fullName, email: user.email },
    memberships: memberships.map(({ companyId, role }) => ({ companyId, role })),
    sessionId: session.id,
    expiresAt: session.expiresAt,
  };
}

export async function revokeSessionToken(rawToken: string | undefined): Promise<void> {
  getSequelize();
  if (!rawToken) return;
  await Session.update(
    { revokedAt: new Date() },
    { where: { tokenHash: hashToken(rawToken), revokedAt: null } },
  );
}

export async function getSessionTokenFromCookie(): Promise<string | undefined> {
  const env = getAuthEnv();
  const cookieName = env.NODE_ENV === "production" ? "__Host-sprintpro_session" : "sprintpro_session";
  return (await cookies()).get(cookieName)?.value;
}
