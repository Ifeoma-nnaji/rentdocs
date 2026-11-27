
"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
   
    await queryInterface.changeColumn("users", "role", {
      type: Sequelize.ENUM(
        "user",
        "landlord",
        "agent",
        "staff",
        "admin"
      ),
      allowNull: false,
      defaultValue: "landlord",
    });

    await queryInterface.sequelize.query(`
      UPDATE users
      SET role = 'landlord'
      WHERE role = 'user'
    `);
  },

  async down(queryInterface, Sequelize) {
    // Do not remove roles if agent or staff accounts already exist.
    const [rows] = await queryInterface.sequelize.query(`
      SELECT COUNT(*) AS total
      FROM users
      WHERE role IN ('agent', 'staff')
    `);

    const assignedRoles = Number(rows[0].total);

    if (assignedRoles > 0) {
      throw new Error(
        "Cannot undo this migration while agent or staff accounts exist."
      );
    }

    // Restore landlord accounts to the previous user role.
    await queryInterface.sequelize.query(`
      UPDATE users
      SET role = 'user'
      WHERE role = 'landlord'
    `);

    // Restore the original ENUM and default.
    await queryInterface.changeColumn("users", "role", {
      type: Sequelize.ENUM("user", "admin"),
      allowNull: false,
      defaultValue: "user",
    });
  },
};
