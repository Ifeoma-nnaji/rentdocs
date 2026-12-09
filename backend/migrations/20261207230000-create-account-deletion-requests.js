"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("account_deletion_requests", {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      email: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      status: {
        type: Sequelize.ENUM(
          "pending_review",
          "approved",
          "rejected",
          "completed"
        ),
        allowNull: false,
        defaultValue: "pending_review",
      },
      verifiedAt: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      reviewedAt: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: null,
      },
      completedAt: {
        type: Sequelize.DATE,
        allowNull: true,
        defaultValue: null,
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
      "account_deletion_requests",
      ["userId"],
      { name: "account_deletion_requests_user_id_idx" }
    );

    await queryInterface.addIndex(
      "account_deletion_requests",
      ["email"],
      { name: "account_deletion_requests_email_idx" }
    );

    await queryInterface.addIndex(
      "account_deletion_requests",
      ["status"],
      { name: "account_deletion_requests_status_idx" }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("account_deletion_requests");
  },
};