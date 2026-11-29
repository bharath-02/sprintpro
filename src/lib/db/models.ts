import "server-only";

import type { Sequelize } from "sequelize";

import { EmailVerificationToken } from "@/modules/auth/models/email-verification-token.model";
import { AuthRateLimit } from "@/modules/auth/models/auth-rate-limit.model";
import { Session } from "@/modules/auth/models/session.model";
import { Company } from "@/modules/companies/models/company.model";
import { CompanyMembership } from "@/modules/companies/models/company-membership.model";
import { User } from "@/modules/users/models/user.model";
import { Product } from "@/modules/products/models/product.model";

const initialized = new WeakSet<Sequelize>();

export function initializeModels(sequelize: Sequelize): void {
  if (initialized.has(sequelize)) return;

  User.initialize(sequelize);
  Company.initialize(sequelize);
  CompanyMembership.initialize(sequelize);
  Session.initialize(sequelize);
  EmailVerificationToken.initialize(sequelize);
  AuthRateLimit.initialize(sequelize);
  Product.initialize(sequelize);

  Company.hasMany(CompanyMembership, { as: "memberships", foreignKey: "companyId", onUpdate: "CASCADE", onDelete: "CASCADE" });
  CompanyMembership.belongsTo(Company, { as: "company", foreignKey: "companyId", onUpdate: "CASCADE", onDelete: "CASCADE" });
  User.hasMany(CompanyMembership, { as: "memberships", foreignKey: "userId", onUpdate: "CASCADE", onDelete: "RESTRICT" });
  CompanyMembership.belongsTo(User, { as: "user", foreignKey: "userId", onUpdate: "CASCADE", onDelete: "RESTRICT" });
  User.hasMany(Session, { as: "sessions", foreignKey: "userId", onUpdate: "CASCADE", onDelete: "CASCADE" });
  Session.belongsTo(User, { as: "user", foreignKey: "userId", onUpdate: "CASCADE", onDelete: "CASCADE" });
  User.hasMany(EmailVerificationToken, {
    as: "emailVerificationTokens",
    foreignKey: "userId",
    onUpdate: "CASCADE",
    onDelete: "CASCADE",
  });
  EmailVerificationToken.belongsTo(User, { as: "user", foreignKey: "userId", onUpdate: "CASCADE", onDelete: "CASCADE" });
  Company.hasMany(Product, { as: "products", foreignKey: "companyId", onUpdate: "CASCADE", onDelete: "CASCADE" });
  Product.belongsTo(Company, { as: "company", foreignKey: "companyId", onUpdate: "CASCADE", onDelete: "CASCADE" });

  initialized.add(sequelize);
}

export { AuthRateLimit, Company, CompanyMembership, EmailVerificationToken, Product, Session, User };
