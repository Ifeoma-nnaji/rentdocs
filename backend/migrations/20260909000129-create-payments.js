"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("payments", {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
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

      tenancyId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "tenancies",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      amount: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: false,
      },

      paymentDate: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },

      paymentMethod: {
        type: Sequelize.ENUM(
          "cash",
          "bank_transfer",
          "card",
          "direct_debit",
          "other"
        ),
        allowNull: false,
        defaultValue: "bank_transfer",
      },

      reference: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      paymentType: {
        type: Sequelize.ENUM(
          "rent",
          "deposit",
          "maintenance",
          "other"
        ),
        allowNull: false,
        defaultValue: "rent",
      },

      status: {
        type: Sequelize.ENUM(
          "pending",
          "completed",
          "failed",
          "refunded"
        ),
        allowNull: false,
        defaultValue: "completed",
      },

      notes: {
        type: Sequelize.TEXT,
        allowNull: true,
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
  },

  async down(queryInterface) {
    await queryInterface.dropTable("payments");
  },
};