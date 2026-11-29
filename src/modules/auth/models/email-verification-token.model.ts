import "server-only";

import { DataTypes, literal, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes, type Sequelize } from "sequelize";

export class EmailVerificationToken extends Model<InferAttributes<EmailVerificationToken>, InferCreationAttributes<EmailVerificationToken>> {
  declare id: CreationOptional<string>;
  declare userId: string;
  declare tokenHash: string;
  declare expiresAt: Date;
  declare consumedAt: CreationOptional<Date | null>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  static initialize(sequelize: Sequelize): void {
    EmailVerificationToken.init(
      {
        id: { type: DataTypes.UUID, primaryKey: true, allowNull: false, defaultValue: literal("gen_random_uuid()") },
        userId: {
          type: DataTypes.UUID,
          allowNull: false,
          field: "user_id",
          references: { model: "users", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "CASCADE",
        },
        tokenHash: { type: DataTypes.STRING(64), allowNull: false, field: "token_hash", validate: { is: /^[0-9a-f]{64}$/ } },
        expiresAt: { type: DataTypes.DATE, allowNull: false, field: "expires_at" },
        consumedAt: { type: DataTypes.DATE, allowNull: true, field: "consumed_at" },
        createdAt: { type: DataTypes.DATE, allowNull: false, field: "created_at", defaultValue: literal("CURRENT_TIMESTAMP") },
        updatedAt: { type: DataTypes.DATE, allowNull: false, field: "updated_at", defaultValue: literal("CURRENT_TIMESTAMP") },
      },
      {
        sequelize,
        modelName: "EmailVerificationToken",
        tableName: "email_verification_tokens",
        timestamps: true,
        indexes: [
          { name: "email_verification_tokens_token_hash_unique", unique: true, fields: ["token_hash"] },
          { name: "email_verification_tokens_user_id_index", fields: ["user_id"] },
        ],
      },
    );
  }
}
