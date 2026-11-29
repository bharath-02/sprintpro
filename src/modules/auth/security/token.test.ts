import { createRawToken, hashToken, TOKEN_RANDOM_BYTES } from "@/modules/auth/security/token";

describe("opaque authentication tokens", () => {
  it("generates a high-entropy token and stores a SHA-256 digest", () => {
    const token = createRawToken();

    expect(Buffer.from(token, "base64url")).toHaveLength(TOKEN_RANDOM_BYTES);
    expect(hashToken(token)).toMatch(/^[0-9a-f]{64}$/);
    expect(hashToken(token)).not.toBe(token);
  });

  it("uses independent random token values", () => {
    expect(createRawToken()).not.toBe(createRawToken());
  });
});
