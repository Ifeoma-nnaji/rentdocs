"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Existing RentDocs accounts are grandfathered as verified. New registrations
    // explicitly create users with emailVerifiedAt = null.
    await queryInterface.addColumn("users", "emailVerifiedAt", {
      type: Sequelize.DATE,
      allowNull: true,
      defaultValue: null,
    });

    await queryInterface.sequelize.query(`
      UPDATE users
      SET emailVerifiedAt = COALESCE(updatedAt, CURRENT_TIMESTAMP)
      WHERE emailVerifiedAt IS NULL
    `);

    await queryInterface.createTable("email_verification_tokens", {
      id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      tokenHash: {
        type: Sequelize.STRING(64),
        allowNull: false,
        unique: true,
      },
      expiresAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    });

    await queryInterface.addIndex(
      "email_verification_tokens",
      ["userId"],
      {
        name: "email_verification_tokens_user_id_unique",
        unique: true,
      }
    );

    await queryInterface.addIndex(
      "email_verification_tokens",
      ["expiresAt"],
      {
        name: "email_verification_tokens_expires_at_idx",
      }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("email_verification_tokens");
    await queryInterface.removeColumn("users", "emailVerifiedAt");
  },
};
