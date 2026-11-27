"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("property_assignments", {
      id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
      },

      propertyId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "properties",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      assignedByUserId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "users",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },

      status: {
        type: Sequelize.ENUM("active", "revoked"),
        allowNull: false,
        defaultValue: "active",
      },

      canViewProperty: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },

      canManageTenants: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      canManageTenancies: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      canViewPayments: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      canRecordPayments: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      canManageDocuments: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      canManageMaintenance: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },

      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },

      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    });

    await queryInterface.addIndex(
      "property_assignments",
      ["propertyId", "userId"],
      {
        unique: true,
        name: "property_assignments_property_user_unique",
      }
    );

    await queryInterface.addIndex(
      "property_assignments",
      ["userId"],
      {
        name: "property_assignments_user_id_idx",
      }
    );

    await queryInterface.addIndex(
      "property_assignments",
      ["assignedByUserId"],
      {
        name: "property_assignments_assigned_by_idx",
      }
    );

    await queryInterface.addIndex(
      "property_assignments",
      ["status"],
      {
        name: "property_assignments_status_idx",
      }
    );
  },

  async down(queryInterface) {
    await queryInterface.dropTable("property_assignments");
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_property_assignments_status";'
    );
  },
};
