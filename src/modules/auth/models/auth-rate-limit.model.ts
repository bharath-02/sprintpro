import "server-only";

import { DataTypes, literal, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes, type Sequelize } from "sequelize";

export class AuthRateLimit extends Model<InferAttributes<AuthRateLimit>, InferCreationAttributes<AuthRateLimit>> {
  declare bucketHash: string;
  declare hits: number;
  declare windowStartedAt: Date;
  declare expiresAt: Date;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  static initialize(sequelize: Sequelize): void {
    AuthRateLimit.init(
      {
        bucketHash: { type: DataTypes.CHAR(64), primaryKey: true, allowNull: false, field: "bucket_hash" },
        hits: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
        windowStartedAt: { type: DataTypes.DATE, allowNull: false, field: "window_started_at" },
        expiresAt: { type: DataTypes.DATE, allowNull: false, field: "expires_at" },
        createdAt: { type: DataTypes.DATE, allowNull: false, field: "created_at", defaultValue: literal("CURRENT_TIMESTAMP") },
        updatedAt: { type: DataTypes.DATE, allowNull: false, field: "updated_at", defaultValue: literal("CURRENT_TIMESTAMP") },
      },
      {
        sequelize,
        modelName: "AuthRateLimit",
        tableName: "auth_rate_limits",
        timestamps: true,
        indexes: [{ name: "auth_rate_limits_expires_at_index", fields: ["expires_at"] }],
      },
    );
  }
}
