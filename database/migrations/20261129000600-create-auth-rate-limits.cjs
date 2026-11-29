"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("auth_rate_limits", {
      bucket_hash: { type: Sequelize.CHAR(64), allowNull: false, primaryKey: true },
      hits: { type: Sequelize.INTEGER, allowNull: false },
      window_started_at: { type: Sequelize.DATE, allowNull: false },
      expires_at: { type: Sequelize.DATE, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
    });
    await queryInterface.sequelize.query(
      "ALTER TABLE auth_rate_limits ADD CONSTRAINT auth_rate_limits_hits_positive_check CHECK (hits > 0)",
    );
    await queryInterface.addIndex("auth_rate_limits", ["expires_at"], {
      name: "auth_rate_limits_expires_at_index",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("auth_rate_limits");
  },
};
