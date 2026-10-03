"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Document extends Model {
    static associate(models) {
      Document.belongsTo(models.User, {
        foreignKey: "userId",
        as: "owner",
      });

      Document.belongsTo(models.Tenancy, {
        foreignKey: "tenancyId",
        as: "tenancy",
      });

      Document.hasMany(models.Analysis, {
        foreignKey: "documentId",
        as: "analyses",
      });
    }
  }

  Document.init(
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
        allowNull: true,
      },

      title: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },

      documentType: {
        type: DataTypes.ENUM(
          "tenancy_agreement",
          "employment_contract",
          "other",
        ),
        allowNull: false,
        defaultValue: "tenancy_agreement",
      },

      fileName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },

      filePath: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      fileUrl: {
        type: DataTypes.TEXT,
        allowNull: true,
      },

      fileType: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },

      fileSize: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },

      extractedText: {
        type: DataTypes.TEXT("long"),
        allowNull: true,
      },

      status: {
        type: DataTypes.ENUM("uploaded", "processing", "completed", "failed"),
        allowNull: false,
        defaultValue: "uploaded",
      },
    },
    {
      sequelize,
      modelName: "Document",
      tableName: "documents",
      timestamps: true,
    },
  );

  return Document;
};
