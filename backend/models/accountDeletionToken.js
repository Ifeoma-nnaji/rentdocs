"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class AccountDeletionToken extends Model {
    static associate(models) {
      AccountDeletionToken.belongsTo(models.User, {
        foreignKey: "userId",
        as: "user",
        onDelete: "CASCADE",
      });
    }
  }

  AccountDeletionToken.init(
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
      tokenHash: {
        type: DataTypes.STRING(64),
        allowNull: false,
        unique: true,
      },
      expiresAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      usedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: null,
      },
    },
    {
      sequelize,
      modelName: "AccountDeletionToken",
      tableName: "account_deletion_tokens",
      timestamps: true,
    }
  );

  return AccountDeletionToken;
};
