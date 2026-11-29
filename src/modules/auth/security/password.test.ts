import { ARGON2ID_OPTIONS, hashPassword, verifyPassword } from "@/modules/auth/security/password";

describe("Argon2id password helpers", () => {
  it("uses explicit Argon2id v19 parameters", () => {
    expect(ARGON2ID_OPTIONS).toMatchObject({
      type: 2,
      version: 0x13,
      memoryCost: 65_536,
      timeCost: 3,
      parallelism: 1,
      hashLength: 32,
      saltLength: 16,
    });
  });

  it("hashes without storing the plaintext and verifies the password", async () => {
    const password = "sample-correct-horse";
    const hash = await hashPassword(password);

    expect(hash).toMatch(/^\$argon2id\$v=19\$/);
    expect(hash).not.toContain(password);
    await expect(verifyPassword(password, hash)).resolves.toBe(true);
    await expect(verifyPassword("wrong-password", hash)).resolves.toBe(false);
  });

  it("rejects oversized passwords without truncating or hashing them", async () => {
    const oversized = "é".repeat(257);

    await expect(hashPassword(oversized)).rejects.toThrow(RangeError);
    await expect(verifyPassword(oversized, "$argon2id$invalid")).resolves.toBe(false);
  });
});
