import "server-only";

import { DataTypes, literal, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes, type Sequelize } from "sequelize";

export class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
  declare id: CreationOptional<string>;
  declare fullName: string;
  declare email: string;
  declare passwordHash: string;
  declare emailVerifiedAt: CreationOptional<Date | null>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  static initialize(sequelize: Sequelize): void {
    User.init(
      {
        id: { type: DataTypes.UUID, primaryKey: true, allowNull: false, defaultValue: literal("gen_random_uuid()") },
        fullName: {
          type: DataTypes.STRING(200),
          allowNull: false,
          field: "full_name",
          validate: { notBlank(value: string) { if (value.trim().length === 0) throw new Error("Full name must not be blank."); } },
        },
        email: {
          type: DataTypes.STRING(320),
          allowNull: false,
          validate: { notBlank(value: string) { if (value.trim().length === 0) throw new Error("Email must not be blank."); }, isEmail: true },
        },
        passwordHash: {
          type: DataTypes.TEXT,
          allowNull: false,
          field: "password_hash",
          validate: { isArgon2id(value: string) { if (!value.startsWith("$argon2id$")) throw new Error("Password hash must use Argon2id."); } },
        },
        emailVerifiedAt: { type: DataTypes.DATE, allowNull: true, field: "email_verified_at" },
        createdAt: { type: DataTypes.DATE, allowNull: false, field: "created_at", defaultValue: literal("CURRENT_TIMESTAMP") },
        updatedAt: { type: DataTypes.DATE, allowNull: false, field: "updated_at", defaultValue: literal("CURRENT_TIMESTAMP") },
      },
      {
        sequelize,
        modelName: "User",
        tableName: "users",
        timestamps: true,
        createdAt: "createdAt",
        updatedAt: "updatedAt",
        indexes: [{ name: "users_email_lower_unique", unique: true, fields: [sequelize.fn("lower", sequelize.col("email"))] }],
      },
    );
  }
}
