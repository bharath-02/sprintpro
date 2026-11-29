import "./../helpers/test-database";

import { QueryTypes } from "sequelize";
import { Client } from "pg";

import { getSequelize } from "@/lib/db/sequelize";
import { Company, CompanyMembership, EmailVerificationToken, Session, User } from "@/lib/db/models";
import { incrementBucketsAndCleanup } from "@/modules/auth/repositories/rate-limit.repository";
import { verifyEmailAndCreateSession } from "@/modules/auth/services/email-verification.service";
import { createRawToken, hashToken } from "@/modules/auth/security/token";
import { hashPassword } from "@/modules/auth/security/password";
import { Product } from "@/lib/db/models";
import { requireCompanyRole } from "@/lib/auth/authorization";
import { listCompanyProducts, findCompanyProduct } from "@/modules/products/services/product.service";

jest.mock("../../src/lib/auth/current-user", () => ({ requireCurrentPrincipal: jest.fn() }));

import { requireCurrentPrincipal } from "@/lib/auth/current-user";

describe("authentication database schema and concurrency", () => {
  const sequelize = getSequelize();

  afterAll(async () => {
    await sequelize.close();
  });

  it("uses the explicitly configured test database and has all migrated tables", async () => {
    const rows = await sequelize.query<{ current_database: string }>("SELECT current_database()", { type: QueryTypes.SELECT });
    expect(rows[0]?.current_database).toBe("sprintpro_test");

    const client = new Client({ connectionString: process.env.TEST_DATABASE_URL });
    await client.connect();
    try {
      const tables = await client.query<{ table_name: string }>(
        "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'",
      );
      expect(new Set(tables.rows.map(({ table_name }) => table_name))).toEqual(new Set([
        "users", "companies", "company_memberships", "sessions", "email_verification_tokens", "auth_rate_limits", "products", "SequelizeMeta",
      ]));
    } finally {
      await client.end();
    }
  });

  it("has the expected columns, indexes, CHECK constraints, and foreign-key deletion policies", async () => {
    const client = new Client({ connectionString: process.env.TEST_DATABASE_URL });
    await client.connect();
    try {
      const columns = await client.query<{ table_name: string; column_name: string; is_nullable: string; data_type: string }>(
        "SELECT table_name, column_name, is_nullable, data_type FROM information_schema.columns WHERE table_schema = 'public' AND table_name <> 'SequelizeMeta'",
      );
      const columnNames = new Set(columns.rows.map(({ table_name, column_name }) => `${table_name}.${column_name}`));
      const expectedColumns = [
        "users.id", "users.full_name", "users.email", "users.password_hash", "users.email_verified_at", "users.created_at", "users.updated_at",
        "companies.id", "companies.name", "companies.created_at", "companies.updated_at",
        "company_memberships.id", "company_memberships.company_id", "company_memberships.user_id", "company_memberships.role", "company_memberships.created_at", "company_memberships.updated_at",
        "sessions.id", "sessions.user_id", "sessions.token_hash", "sessions.remember_me", "sessions.expires_at", "sessions.revoked_at", "sessions.created_at", "sessions.updated_at",
        "email_verification_tokens.id", "email_verification_tokens.user_id", "email_verification_tokens.token_hash", "email_verification_tokens.expires_at", "email_verification_tokens.consumed_at", "email_verification_tokens.created_at", "email_verification_tokens.updated_at",
        "auth_rate_limits.bucket_hash", "auth_rate_limits.hits", "auth_rate_limits.window_started_at", "auth_rate_limits.expires_at", "auth_rate_limits.created_at", "auth_rate_limits.updated_at",
        "products.id", "products.company_id", "products.name", "products.description", "products.created_at", "products.updated_at",
      ];
      expect(columnNames).toEqual(new Set(expectedColumns));
      expect(columns.rows.find((column) => column.table_name === "users" && column.column_name === "password_hash")?.is_nullable).toBe("NO");
      expect(columns.rows.find((column) => column.table_name === "sessions" && column.column_name === "remember_me")?.is_nullable).toBe("NO");

      const indexes = await client.query<{ indexname: string; indexdef: string }>(
        "SELECT indexname, indexdef FROM pg_indexes WHERE schemaname = 'public'",
      );
      const indexNames = new Set(indexes.rows.map(({ indexname }) => indexname));
      for (const name of [
        "users_email_lower_unique", "company_memberships_company_user_unique", "company_memberships_user_id_index",
        "sessions_token_hash_unique", "sessions_user_id_index", "email_verification_tokens_token_hash_unique",
        "email_verification_tokens_user_id_index", "auth_rate_limits_expires_at_index",
        "products_company_name_lower_unique",
      ]) expect(indexNames).toContain(name);
      expect(indexes.rows.find(({ indexname }) => indexname === "products_company_name_lower_unique")?.indexdef).toMatch(/company_id.*lower\(\(?name/i);
      expect(indexes.rows.find(({ indexname }) => indexname === "users_email_lower_unique")?.indexdef).toMatch(/lower\(/i);

      const constraints = await client.query<{ conname: string; definition: string }>(
        "SELECT conname, pg_get_constraintdef(oid) AS definition FROM pg_constraint WHERE connamespace = 'public'::regnamespace",
      );
      const definitions = new Map(constraints.rows.map(({ conname, definition }) => [conname, definition]));
      expect(definitions.get("company_memberships_role_check")).toMatch(/'OWNER'.*'ADMIN'.*'MEMBER'/);
      expect(definitions.get("users_password_hash_argon2id_check")).toContain("$argon2id$");
      expect(definitions.get("sessions_token_hash_hex_check")).toContain("64");
      expect(definitions.get("products_name_nonblank_check")).toMatch(/btrim\(\(?name/i);

      const foreignKeys = await client.query<{ conname: string; delete_action: string }>(
        "SELECT conname, confdeltype AS delete_action FROM pg_constraint WHERE contype = 'f' AND connamespace = 'public'::regnamespace",
      );
      const deleteActions = new Map(foreignKeys.rows.map(({ conname, delete_action }) => [conname, delete_action]));
      expect(deleteActions.get("company_memberships_company_id_fkey")).toBe("c");
      expect(deleteActions.get("company_memberships_user_id_fkey")).toBe("r");
      expect(deleteActions.get("sessions_user_id_fkey")).toBe("c");
      expect(deleteActions.get("email_verification_tokens_user_id_fkey")).toBe("c");
      expect(deleteActions.get("products_company_id_fkey")).toBe("c");
    } finally {
      await client.end();
    }
  });

  it("creates products with company-scoped unique names and scopes list and detail queries", async () => {
    const suffix = createRawToken();
    const company = await Company.create({ name: `Product ${suffix}` });
    const otherCompany = await Company.create({ name: `Other ${suffix}` });
    try {
      const product = await Product.create({ companyId: company.id, name: "BGOF", description: "Payments platform" });
      const otherProduct = await Product.create({ companyId: otherCompany.id, name: "BGOF", description: null });
      expect((await listCompanyProducts(company.id)).map(({ id }) => id)).toEqual([product.id]);
      expect(await findCompanyProduct(company.id, product.id)).toMatchObject({ id: product.id, name: "BGOF" });
      expect(await findCompanyProduct(company.id, otherProduct.id)).toBeNull();
      await expect(Product.create({ companyId: company.id, name: "bgof", description: null })).rejects.toThrow();
      await expect(Product.create({ companyId: company.id, name: "   ", description: null })).rejects.toThrow();
    } finally {
      await Company.destroy({ where: { id: [company.id, otherCompany.id] } });
    }
  });

  it("allows OWNER and ADMIN company roles and rejects MEMBER product creation authorization", async () => {
    const suffix = createRawToken();
    const user = await User.create({ fullName: "Role Test", email: `${suffix}@example.test`, passwordHash: await hashPassword("test-only password 123"), emailVerifiedAt: new Date() });
    const company = await Company.create({ name: `Roles ${suffix}` });
    await CompanyMembership.create({ userId: user.id, companyId: company.id, role: "OWNER" });
    try {
      const principal = { user: { id: user.id, fullName: user.fullName, email: user.email }, memberships: [{ companyId: company.id, role: "OWNER" as const }], sessionId: "test", expiresAt: new Date(Date.now() + 60_000) };
      const currentPrincipal = jest.mocked(requireCurrentPrincipal);
      currentPrincipal.mockResolvedValue(principal);
      await expect(requireCompanyRole(company.id, ["OWNER", "ADMIN"])).resolves.toMatchObject({ membership: { role: "OWNER" } });
      await CompanyMembership.update({ role: "ADMIN" }, { where: { userId: user.id, companyId: company.id } });
      await expect(requireCompanyRole(company.id, ["OWNER", "ADMIN"])).resolves.toMatchObject({ membership: { role: "ADMIN" } });
      await CompanyMembership.update({ role: "MEMBER" }, { where: { userId: user.id, companyId: company.id } });
      await expect(requireCompanyRole(company.id, ["OWNER", "ADMIN"])).rejects.toThrow("Not authorized");
      currentPrincipal.mockReset();
    } finally {
      await Company.destroy({ where: { id: company.id } });
      await user.destroy();
    }
  });

  it("commits rejected rate-limit increments and serializes concurrent bucket updates", async () => {
    const bucketHash = `test-${createRawToken()}`;
    try {
      const updates = await Promise.all(Array.from({ length: 12 }, () => incrementBucketsAndCleanup([{ bucketHash, windowSeconds: 60 }])));
      expect(Math.max(...updates.map(([row]) => row!.hits))).toBe(12);
    } finally {
      await sequelize.query("DELETE FROM auth_rate_limits WHERE bucket_hash = :bucketHash", { replacements: { bucketHash } });
    }
  });

  it("enforces unique membership, role CHECK, and user deletion RESTRICT", async () => {
    const suffix = createRawToken();
    const user = await User.create({ fullName: "Schema Test", email: `${suffix}@example.test`, passwordHash: await hashPassword("test-only password 123"), emailVerifiedAt: new Date() });
    const company = await Company.create({ name: `Schema ${suffix}` });
    try {
      await CompanyMembership.create({ userId: user.id, companyId: company.id, role: "OWNER" });
      await expect(CompanyMembership.create({ userId: user.id, companyId: company.id, role: "MEMBER" })).rejects.toThrow();
      await expect(CompanyMembership.create({ userId: user.id, companyId: company.id, role: "ROOT" as "OWNER" })).rejects.toThrow();
      await expect(user.destroy()).rejects.toThrow();
    } finally {
      await Company.destroy({ where: { id: company.id } });
      await user.destroy();
    }
  });

  it("allows concurrent verification to create exactly one session", async () => {
    const suffix = createRawToken();
    const user = await User.create({ fullName: "Verify Test", email: `${suffix}@example.test`, passwordHash: await hashPassword("test-only password 123"), emailVerifiedAt: null });
    const company = await Company.create({ name: `Verify ${suffix}` });
    await CompanyMembership.create({ userId: user.id, companyId: company.id, role: "OWNER" });
    const rawToken = createRawToken();
    await EmailVerificationToken.create({ userId: user.id, tokenHash: hashToken(rawToken), expiresAt: new Date(Date.now() + 60_000), consumedAt: null });
    try {
      const outcomes = await Promise.all(Array.from({ length: 6 }, () => verifyEmailAndCreateSession(rawToken)));
      expect(outcomes.filter(({ status }) => status === "verified")).toHaveLength(1);
      expect(outcomes.filter(({ status }) => status === "invalid")).toHaveLength(5);
      expect(await Session.count({ where: { userId: user.id } })).toBe(1);
    } finally {
      await Company.destroy({ where: { id: company.id } });
      await user.destroy();
    }
  });
});
