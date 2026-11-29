"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("company_memberships", {
      id: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true,
        defaultValue: Sequelize.literal("gen_random_uuid()"),
      },
      company_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "companies", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },
      role: { type: Sequelize.TEXT, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
    });
    await queryInterface.sequelize.query(
      "ALTER TABLE company_memberships ADD CONSTRAINT company_memberships_role_check CHECK (role IN ('OWNER', 'ADMIN', 'MEMBER'))",
    );
    await queryInterface.addConstraint("company_memberships", {
      fields: ["company_id", "user_id"],
      type: "unique",
      name: "company_memberships_company_user_unique",
    });
    await queryInterface.addIndex("company_memberships", ["user_id"], {
      name: "company_memberships_user_id_index",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("company_memberships");
  },
};
