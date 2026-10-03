"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("documents", {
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
        allowNull: true,
        references: {
          model: "tenancies",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },

      title: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      documentType: {
        type: Sequelize.ENUM(
          "tenancy_agreement",
          "employment_contract",
          "other"
        ),
        allowNull: false,
        defaultValue: "tenancy_agreement",
      },

      fileName: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },

      filePath: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      fileUrl: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      fileType: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },

      fileSize: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },

      extractedText: {
        type: Sequelize.TEXT("long"),
        allowNull: true,
      },

      status: {
        type: Sequelize.ENUM(
          "uploaded",
          "processing",
          "completed",
          "failed"
        ),
        allowNull: false,
        defaultValue: "uploaded",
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
    await queryInterface.dropTable("documents");
  },
};