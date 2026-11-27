"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Property extends Model {
    static associate(models) {
      Property.belongsTo(models.User, {
        foreignKey: "userId",
        as: "owner",
      });

      Property.hasMany(models.Tenancy, {
        foreignKey: "propertyId",
        as: "tenancies",
      });

      Property.hasMany(models.PropertyAssignment, {
        foreignKey: "propertyId",
        as: "assignments",
      });
    }
  }

  Property.init(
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

      title: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },

      address: {
        type: DataTypes.TEXT,
        allowNull: false,
      },

      city: DataTypes.STRING(100),

      postcode: DataTypes.STRING(20),

      propertyType: {
        type: DataTypes.ENUM(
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

      bedrooms: DataTypes.INTEGER,

      monthlyRent: DataTypes.DECIMAL(12, 2),

      description: DataTypes.TEXT,
    },
    {
      sequelize,
      modelName: "Property",
      tableName: "properties",
      timestamps: true,
    }
  );

  return Property;
};
