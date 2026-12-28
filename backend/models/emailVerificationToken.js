"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class EmailVerificationToken extends Model {
    static associate(models) {
      EmailVerificationToken.belongsTo(models.User, {
        foreignKey: "userId",
        as: "user",
      });
    }
  }

  EmailVerificationToken.init(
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
    },
    {
      sequelize,
      modelName: "EmailVerificationToken",
      tableName: "email_verification_tokens",
      timestamps: true,
    }
  );

  return EmailVerificationToken;
};
