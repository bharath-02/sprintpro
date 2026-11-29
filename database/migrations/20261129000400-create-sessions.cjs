"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("sessions", {
      id: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true,
        defaultValue: Sequelize.literal("gen_random_uuid()"),
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      token_hash: { type: Sequelize.STRING(64), allowNull: false },
      remember_me: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      expires_at: { type: Sequelize.DATE, allowNull: false },
      revoked_at: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
    });
    await queryInterface.sequelize.query(
      "ALTER TABLE sessions ADD CONSTRAINT sessions_token_hash_hex_check CHECK (token_hash ~ '^[0-9a-f]{64}$')",
    );
    await queryInterface.addIndex("sessions", ["token_hash"], { name: "sessions_token_hash_unique", unique: true });
    await queryInterface.addIndex("sessions", ["user_id"], { name: "sessions_user_id_index" });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("sessions");
  },
};
