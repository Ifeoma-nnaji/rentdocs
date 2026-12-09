"use strict";

const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class DataRightsRequest extends Model {
    static associate(models) {
      DataRightsRequest.belongsTo(models.User, {
        foreignKey: "userId",
        as: "user",
      });
      DataRightsRequest.belongsTo(models.User, {
        foreignKey: "reviewedBy",
        as: "reviewer",
      });
    }
  }

  DataRightsRequest.init(
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      userId: { type: DataTypes.INTEGER, allowNull: false },
      requestType: {
        type: DataTypes.ENUM("access", "correction", "portability", "erasure", "restriction", "objection"),
        allowNull: false,
      },
      details: { type: DataTypes.TEXT, allowNull: false },
      status: {
        type: DataTypes.ENUM("submitted", "in_review", "awaiting_information", "completed", "rejected"),
        allowNull: false,
        defaultValue: "submitted",
      },
      adminResponse: { type: DataTypes.TEXT, allowNull: true },
      reviewedBy: { type: DataTypes.INTEGER, allowNull: true },
      reviewedAt: { type: DataTypes.DATE, allowNull: true },
    },
    {
      sequelize,
      modelName: "DataRightsRequest",
      tableName: "data_rights_requests",
      timestamps: true,
    }
  );

  return DataRightsRequest;
};
