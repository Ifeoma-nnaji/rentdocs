"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Tenancy extends Model {
    static associate(models) {
      Tenancy.belongsTo(models.User, {
        foreignKey: "userId",
        as: "owner",
      });

      Tenancy.belongsTo(models.Property, {
        foreignKey: "propertyId",
        as: "property",
      });

      Tenancy.belongsTo(models.Tenant, {
        foreignKey: "tenantId",
        as: "tenant",
      });

      Tenancy.hasMany(models.Payment, {
        foreignKey: "tenancyId",
        as: "payments",
      });

      Tenancy.hasMany(models.Document, {
        foreignKey: "tenancyId",
        as: "documents",
      });
    }
  }

  Tenancy.init(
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
        allowNull: false,
      },

      startDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },

      endDate: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },

      rentAmount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },

      rentFrequency: {
        type: DataTypes.ENUM("weekly", "monthly", "quarterly", "yearly"),
        allowNull: false,
        defaultValue: "monthly",
      },

      depositAmount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: true,
      },

      depositPaid: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      status: {
        type: DataTypes.ENUM("pending", "active", "ended"),
        allowNull: false,
        defaultValue: "pending",
      },

      agreementDocumentId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },

      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "Tenancy",
      tableName: "tenancies",
      timestamps: true,
    },
  );

  return Tenancy;
};
