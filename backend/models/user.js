"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      User.hasMany(models.Property, {
        foreignKey: "userId",
        as: "properties",
      });

      User.hasMany(models.Tenant, {
        foreignKey: "userId",
        as: "tenants",
      });

      User.hasMany(models.Tenancy, {
        foreignKey: "userId",
        as: "tenancies",
      });

      User.hasMany(models.Payment, {
        foreignKey: "userId",
        as: "payments",
      });

      User.hasMany(models.Document, {
        foreignKey: "userId",
        as: "documents",
      });

      User.hasMany(models.Analysis, {
        foreignKey: "userId",
        as: "analyses",
      });

      // Property assignments received by this user.
      User.hasMany(models.PropertyAssignment, {
        foreignKey: "userId",
        as: "receivedPropertyAssignments",
      });

      // Property assignments created by this user.
      User.hasMany(models.PropertyAssignment, {
        foreignKey: "assignedByUserId",
        as: "madePropertyAssignments",
      });
    }
  }

  User.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      firstName: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },

      lastName: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },

      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        validate: {
          isEmail: true,
        },
      },

      password: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },

      phone: {
        type: DataTypes.STRING(30),
        allowNull: true,
      },

      role: {
        type: DataTypes.ENUM(
          "user",
          "landlord",
          "agent",
          "staff",
          "admin"
        ),
        allowNull: false,
        defaultValue: "landlord",
      },
    },
    {
      sequelize,
      modelName: "User",
      tableName: "users",
      timestamps: true,
    }
  );

  return User;
};
