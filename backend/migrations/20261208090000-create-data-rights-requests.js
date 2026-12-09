 "use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("data_rights_requests", {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: "users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      requestType: {
        type: Sequelize.ENUM("access", "correction", "portability", "erasure", "restriction", "objection"),
        allowNull: false,
      },
      details: { type: Sequelize.TEXT, allowNull: false },
      status: {
        type: Sequelize.ENUM("submitted", "in_review", "awaiting_information", "completed", "rejected"),
        allowNull: false,
        defaultValue: "submitted",
      },
      adminResponse: { type: Sequelize.TEXT, allowNull: true },
      reviewedBy: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: "users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "SET NULL",
      },
      reviewedAt: { type: Sequelize.DATE, allowNull: true },
      createdAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updatedAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
    });
    await queryInterface.addIndex("data_rights_requests", ["userId"], { name: "data_rights_requests_user_id_idx" });
    await queryInterface.addIndex("data_rights_requests", ["status"], { name: "data_rights_requests_status_idx" });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("data_rights_requests");
  },
};
