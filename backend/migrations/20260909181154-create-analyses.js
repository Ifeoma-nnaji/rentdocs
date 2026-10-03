"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("analyses", {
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

      documentId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "documents",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      status: {
        type: Sequelize.ENUM("pending", "processing", "completed", "failed"),
        allowNull: false,
        defaultValue: "pending",
      },

      summary: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      risks: {
        type: Sequelize.TEXT("long"),
        allowNull: true,
      },

      keyClauses: {
        type: Sequelize.TEXT("long"),
        allowNull: true,
      },

      recommendations: {
        type: Sequelize.TEXT("long"),
        allowNull: true,
      },

      rawAnalysis: {
        type: Sequelize.TEXT("long"),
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
    await queryInterface.dropTable("analyses");
  },
};
