"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Payment extends Model {
    static associate(models) {
      Payment.belongsTo(models.User, {
        foreignKey: "userId",
        as: "owner",
      });

      Payment.belongsTo(models.Tenancy, {
        foreignKey: "tenancyId",
        as: "tenancy",
      });
    }
  }

  Payment.init(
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

      tenancyId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },

      paymentDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },

      paymentMethod: {
        type: DataTypes.ENUM(
          "cash",
          "bank_transfer",
          "card",
          "direct_debit",
          "other",
        ),
        allowNull: false,
        defaultValue: "bank_transfer",
      },

      reference: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      paymentType: {
        type: DataTypes.ENUM("rent", "deposit", "maintenance", "other"),
        allowNull: false,
        defaultValue: "rent",
      },

      status: {
        type: DataTypes.ENUM("pending", "completed", "failed", "refunded"),
        allowNull: false,
        defaultValue: "completed",
      },

      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "Payment",
      tableName: "payments",
      timestamps: true,
    },
  );

  return Payment;
};
