"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("email_verification_tokens", {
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
      expires_at: { type: Sequelize.DATE, allowNull: false },
      consumed_at: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
    });
    await queryInterface.sequelize.query(
      "ALTER TABLE email_verification_tokens ADD CONSTRAINT email_verification_tokens_token_hash_hex_check CHECK (token_hash ~ '^[0-9a-f]{64}$')",
    );
    await queryInterface.addIndex("email_verification_tokens", ["token_hash"], {
      name: "email_verification_tokens_token_hash_unique",
      unique: true,
    });
    await queryInterface.addIndex("email_verification_tokens", ["user_id"], {
      name: "email_verification_tokens_user_id_index",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("email_verification_tokens");
  },
};
