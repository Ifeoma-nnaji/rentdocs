"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class PropertyAssignment extends Model {
    static associate(models) {
      PropertyAssignment.belongsTo(models.Property, {
        foreignKey: "propertyId",
        as: "property",
      });

      PropertyAssignment.belongsTo(models.User, {
        foreignKey: "userId",
        as: "assignee",
      });

      PropertyAssignment.belongsTo(models.User, {
        foreignKey: "assignedByUserId",
        as: "assignedBy",
      });
    }
  }

  PropertyAssignment.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      propertyId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      assignedByUserId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      status: {
        type: DataTypes.ENUM("active", "revoked"),
        allowNull: false,
        defaultValue: "active",
      },

      canViewProperty: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },

      canManageTenants: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      canManageTenancies: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      canViewPayments: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      canRecordPayments: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      canManageDocuments: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      canManageMaintenance: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    },
    {
      sequelize,
      modelName: "PropertyAssignment",
      tableName: "property_assignments",
      timestamps: true,
    }
  );

  return PropertyAssignment;
};
