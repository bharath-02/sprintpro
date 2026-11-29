import { hashRateLimitIdentity } from "@/modules/auth/services/rate-limit.service";

describe("rate-limit identity hashing", () => {
  it("is deterministic but scopes identical identities by operation", () => {
    const secret = "a".repeat(64);

    expect(hashRateLimitIdentity("login", "127.0.0.1", secret)).toBe(
      hashRateLimitIdentity("login", "127.0.0.1", secret),
    );
    expect(hashRateLimitIdentity("login", "127.0.0.1", secret)).not.toBe(
      hashRateLimitIdentity("registration", "127.0.0.1", secret),
    );
    expect(hashRateLimitIdentity("login", "user@example.com", secret)).not.toContain("user@example.com");
  });
});
