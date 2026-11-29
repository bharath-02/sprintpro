import "server-only";

import { DataTypes, literal, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes, type Sequelize } from "sequelize";

export class Company extends Model<InferAttributes<Company>, InferCreationAttributes<Company>> {
  declare id: CreationOptional<string>;
  declare name: string;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  static initialize(sequelize: Sequelize): void {
    Company.init(
      {
        id: { type: DataTypes.UUID, primaryKey: true, allowNull: false, defaultValue: literal("gen_random_uuid()") },
        name: {
          type: DataTypes.STRING(200),
          allowNull: false,
          validate: { notBlank(value: string) { if (value.trim().length === 0) throw new Error("Company name must not be blank."); } },
        },
        createdAt: { type: DataTypes.DATE, allowNull: false, field: "created_at", defaultValue: literal("CURRENT_TIMESTAMP") },
        updatedAt: { type: DataTypes.DATE, allowNull: false, field: "updated_at", defaultValue: literal("CURRENT_TIMESTAMP") },
      },
      { sequelize, modelName: "Company", tableName: "companies", timestamps: true },
    );
  }
}
