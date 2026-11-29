import "server-only";

import { DataTypes, literal, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes, type Sequelize } from "sequelize";

export class Product extends Model<InferAttributes<Product>, InferCreationAttributes<Product>> {
  declare id: CreationOptional<string>;
  declare companyId: string;
  declare name: string;
  declare description: CreationOptional<string | null>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  static initialize(sequelize: Sequelize): void {
    Product.init(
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
        name: {
          type: DataTypes.STRING(200),
          allowNull: false,
          validate: { notBlank(value: string) { if (value.trim().length === 0) throw new Error("Product name must not be blank."); } },
        },
        description: { type: DataTypes.TEXT, allowNull: true },
        createdAt: { type: DataTypes.DATE, allowNull: false, field: "created_at", defaultValue: literal("CURRENT_TIMESTAMP") },
        updatedAt: { type: DataTypes.DATE, allowNull: false, field: "updated_at", defaultValue: literal("CURRENT_TIMESTAMP") },
      },
      {
        sequelize,
        modelName: "Product",
        tableName: "products",
        timestamps: true,
        indexes: [
          { name: "products_company_name_lower_unique", unique: true, fields: ["company_id", sequelize.fn("lower", sequelize.col("name"))] },
        ],
      },
    );
  }
}
