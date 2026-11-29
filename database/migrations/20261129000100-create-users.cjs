"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("users", {
      id: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true,
        defaultValue: Sequelize.literal("gen_random_uuid()"),
      },
      full_name: { type: Sequelize.STRING(200), allowNull: false },
      email: { type: Sequelize.STRING(320), allowNull: false },
      password_hash: { type: Sequelize.TEXT, allowNull: false },
      email_verified_at: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
    });

    await queryInterface.sequelize.query(
      "ALTER TABLE users ADD CONSTRAINT users_full_name_nonblank_check CHECK (btrim(full_name) <> ''), ADD CONSTRAINT users_email_nonblank_check CHECK (btrim(email) <> ''), ADD CONSTRAINT users_password_hash_argon2id_check CHECK (password_hash LIKE '$argon2id$%')",
    );
    await queryInterface.addIndex("users", [Sequelize.fn("lower", Sequelize.col("email"))], {
      name: "users_email_lower_unique",
      unique: true,
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("users");
  },
};
