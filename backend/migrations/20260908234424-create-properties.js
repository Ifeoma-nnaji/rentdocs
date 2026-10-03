"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("properties", {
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

      title: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },

      address: {
        type: Sequelize.TEXT,
        allowNull: false,
      },

      city: {
        type: Sequelize.STRING(100),
        allowNull: true,
      },

      postcode: {
        type: Sequelize.STRING(20),
        allowNull: true,
      },

      propertyType: {
        type: Sequelize.ENUM(
          "house",
          "flat",
          "bungalow",
          "room",
          "studio",
          "other"
        ),
        allowNull: false,
        defaultValue: "house",
      },

      bedrooms: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },

      monthlyRent: {
        type: Sequelize.DECIMAL(12, 2),
        allowNull: true,
      },

      description: {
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
    await queryInterface.dropTable("properties");
  },
};