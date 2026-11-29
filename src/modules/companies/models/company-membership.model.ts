import "server-only";

import { DataTypes, literal, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes, type Sequelize } from "sequelize";

export const COMPANY_ROLES = ["OWNER", "ADMIN", "MEMBER"] as const;
export type CompanyRole = (typeof COMPANY_ROLES)[number];

export class CompanyMembership extends Model<InferAttributes<CompanyMembership>, InferCreationAttributes<CompanyMembership>> {
  declare id: CreationOptional<string>;
  declare companyId: string;
  declare userId: string;
  declare role: CompanyRole;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  static initialize(sequelize: Sequelize): void {
    CompanyMembership.init(
      {
        id: { type: DataTypes.UUID, primaryKey: true, allowNull: false, defaultValue: literal("gen_random_uuid()") },
        companyId: {
          type: DataTypes.UUID,
          allowNull: false,
          field: "company_id",
          references: { model: "companies", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "CASCADE",
        },
        userId: {
          type: DataTypes.UUID,
          allowNull: false,
          field: "user_id",
          references: { model: "users", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "RESTRICT",
        },
        role: { type: DataTypes.TEXT, allowNull: false, validate: { isIn: [COMPANY_ROLES] } },
        createdAt: { type: DataTypes.DATE, allowNull: false, field: "created_at", defaultValue: literal("CURRENT_TIMESTAMP") },
        updatedAt: { type: DataTypes.DATE, allowNull: false, field: "updated_at", defaultValue: literal("CURRENT_TIMESTAMP") },
      },
      {
        sequelize,
        modelName: "CompanyMembership",
        tableName: "company_memberships",
        timestamps: true,
        indexes: [
          { name: "company_memberships_company_user_unique", unique: true, fields: ["company_id", "user_id"] },
          { name: "company_memberships_user_id_index", fields: ["user_id"] },
        ],
      },
    );
  }
}
