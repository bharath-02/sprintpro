import "server-only";

import argon2 from "argon2";
import { isPasswordWithinByteLimit, PASSWORD_MAX_UTF8_BYTES } from "@/modules/auth/validation/password-policy";

/**
 * Argon2id v19 settings: 64 MiB memory, 3 passes, one lane, 32-byte hash,
 * and 16-byte random salt. The benchmark is recorded in docs/architecture/authentication.md.
 */
export const ARGON2ID_OPTIONS = Object.freeze({
  type: argon2.argon2id,
  version: 0x13,
  memoryCost: 65_536,
  timeCost: 3,
  parallelism: 1,
  hashLength: 32,
  saltLength: 16,
});

export async function hashPassword(password: string): Promise<string> {
  if (!isPasswordWithinByteLimit(password)) {
    throw new RangeError(`Password must not exceed ${PASSWORD_MAX_UTF8_BYTES} UTF-8 bytes.`);
  }
  return argon2.hash(password, ARGON2ID_OPTIONS);
}

export async function verifyPassword(password: string, encodedHash: string): Promise<boolean> {
  if (!isPasswordWithinByteLimit(password) || !encodedHash.startsWith("$argon2id$")) return false;
  try {
    return await argon2.verify(encodedHash, password);
  } catch {
    return false;
  }
}
