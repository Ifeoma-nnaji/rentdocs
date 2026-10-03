"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Analysis extends Model {
    static associate(models) {
      Analysis.belongsTo(models.User, {
        foreignKey: "userId",
        as: "owner",
      });

      Analysis.belongsTo(models.Document, {
        foreignKey: "documentId",
        as: "document",
      });
    }
  }

  Analysis.init(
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

      documentId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },

      status: {
        type: DataTypes.ENUM(
          "pending",
          "processing",
          "completed",
          "failed"
        ),
        allowNull: false,
        defaultValue: "pending",
      },

      summary: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      risks: {
        type: DataTypes.TEXT("long"),
        allowNull: true,
      },

      keyClauses: {
        type: DataTypes.TEXT("long"),
        allowNull: true,
      },

      recommendations: {
        type: DataTypes.TEXT("long"),
        allowNull: true,
      },

      rawAnalysis: {
        type: DataTypes.TEXT("long"),
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: "Analysis",
      tableName: "analyses",
      timestamps: true,
    }
  );

  return Analysis;
};