import "server-only";

import { createHash, randomBytes } from "node:crypto";

export const TOKEN_RANDOM_BYTES = 32;

export function createRawToken(): string {
  return randomBytes(TOKEN_RANDOM_BYTES).toString("base64url");
}

export function hashToken(rawToken: string): string {
  return createHash("sha256").update(rawToken, "utf8").digest("hex");
}
