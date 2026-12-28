"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("account_deletion_requests", "retentionReason", {
      type: Sequelize.TEXT,
      allowNull: true,
    });

    await queryInterface.addColumn("account_deletion_requests", "retentionUntil", {
      type: Sequelize.DATEONLY,
      allowNull: true,
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn("account_deletion_requests", "retentionUntil");
    await queryInterface.removeColumn("account_deletion_requests", "retentionReason");
  },
};
