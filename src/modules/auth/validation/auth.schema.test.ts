import { loginSchema, registrationSchema } from "@/modules/auth/validation/auth.schema";

describe("authentication input schemas", () => {
  it("normalizes registration email and validates confirmation", () => {
    const parsed = registrationSchema.safeParse({
      fullName: " Jordan Rivera ",
      companyName: " Studio North ",
      email: " TEAM@EXAMPLE.COM ",
      password: "a sufficiently long password",
      confirmPassword: "a sufficiently long password",
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.email).toBe("team@example.com");
      expect(parsed.data.fullName).toBe("Jordan Rivera");
    }
  });

  it("rejects mismatched confirmation and passwords over the UTF-8 limit", () => {
    expect(registrationSchema.safeParse({
      fullName: "Jordan Rivera",
      companyName: "Studio North",
      email: "team@example.com",
      password: "a sufficiently long password",
      confirmPassword: "different password",
    }).success).toBe(false);

    expect(loginSchema.safeParse({ email: "team@example.com", password: "é".repeat(257) }).success).toBe(false);
  });

  it("defaults Remember me to false", () => {
    const parsed = loginSchema.safeParse({ email: "TEAM@example.com", password: "correct horse battery" });

    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.rememberMe).toBe(false);
  });
});
