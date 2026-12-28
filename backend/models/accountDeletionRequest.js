"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class AccountDeletionRequest extends Model {
    static associate(models) {
      AccountDeletionRequest.belongsTo(models.User, {
        foreignKey: "userId",
        as: "user",
        onDelete: "SET NULL",
      });
    }
  }

  AccountDeletionRequest.init(
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: {
          isEmail: true,
        },
      },
      status: {
        type: DataTypes.ENUM(
          "pending_review",
          "approved",
          "rejected",
          "completed"
        ),
        allowNull: false,
        defaultValue: "pending_review",
      },
      verifiedAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      reviewedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: null,
      },
      completedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: null,
      },
      retentionReason: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      retentionUntil: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "AccountDeletionRequest",
      tableName: "account_deletion_requests",
      timestamps: true,
    }
  );

  return AccountDeletionRequest;
};