"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Maintenance extends Model {
    static associate(models) {
      Maintenance.belongsTo(models.User, {
        foreignKey: "userId",
        as: "owner",
      });

      Maintenance.belongsTo(models.Property, {
        foreignKey: "propertyId",
        as: "property",
      });

      Maintenance.belongsTo(models.Tenant, {
        foreignKey: "tenantId",
        as: "tenant",
      });
    }
  }

  Maintenance.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      propertyId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      tenantId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },

      flatNumber: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },

      title: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },

      description: {
        type: DataTypes.TEXT,
        allowNull: false,
      },

      priority: {
        type: DataTypes.ENUM("low", "medium", "high", "urgent"),
        allowNull: false,
        defaultValue: "medium",
      },

      status: {
        type: DataTypes.ENUM("open", "in_progress", "resolved"),
        allowNull: false,
        defaultValue: "open",
      },

      dateReported: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },

      estimatedCost: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },

      actualCost: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        defaultValue: 0,
      },

      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "Maintenance",
      tableName: "maintenance",
      timestamps: true,
    }
  );

  return Maintenance;
};