import "server-only";

import { Op, type Transaction } from "sequelize";

import { getSequelize } from "@/lib/db/sequelize";
import { EmailVerificationToken, User } from "@/lib/db/models";
import { createSessionInTransaction, type SessionGrant } from "@/modules/auth/services/session.service";
import { hashToken } from "@/modules/auth/security/token";

export type VerificationResult = { status: "invalid" } | { status: "verified"; grant: SessionGrant };

export async function verifyEmailAndCreateSession(rawToken: string, now = new Date()): Promise<VerificationResult> {
  const sequelize = getSequelize();
  const tokenHash = hashToken(rawToken);

  const result = await sequelize.transaction(async (transaction: Transaction): Promise<VerificationResult> => {
    const candidate = await EmailVerificationToken.findOne({
      where: { tokenHash, consumedAt: null, expiresAt: { [Op.gt]: now } },
      transaction,
      attributes: ["id", "userId"],
    });
    if (!candidate) return { status: "invalid" };

    // Resend locks the user before changing verification-token rows. Keep the same order here.
    const user = await User.findByPk(candidate.userId, { transaction, lock: transaction.LOCK.UPDATE });
    if (!user || user.emailVerifiedAt) return { status: "invalid" };

    const record = await EmailVerificationToken.findOne({
      where: { id: candidate.id, userId: user.id, tokenHash, consumedAt: null, expiresAt: { [Op.gt]: now } },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!record) return { status: "invalid" };

    const [consumed] = await EmailVerificationToken.update(
      { consumedAt: now },
      { where: { id: record.id, consumedAt: null, expiresAt: { [Op.gt]: now } }, transaction },
    );
    if (consumed !== 1) return { status: "invalid" };

    user.emailVerifiedAt = now;
    await user.save({ transaction });
    await EmailVerificationToken.update(
      { consumedAt: now },
      { where: { userId: user.id, consumedAt: null }, transaction },
    );

    const grant = await createSessionInTransaction(user.id, false, transaction, now);
    return { status: "verified", grant };
  });

  return result;
}
