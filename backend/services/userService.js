"use strict";

const models = require("../models");
const { User } = models;
const AppError = require("../errors/AppError");
const { Op } = require("sequelize");
const emailVerificationService = require("./emailVerificationService");

const getMe = async (userId) => {
  const user = await User.findByPk(userId, {
    attributes: { exclude: ["password"] },
  });

  if (!user) throw new AppError("User not found", 404);
  return user;
};

const getUser = async (id) => {
  const user = await User.findByPk(id, {
    attributes: { exclude: ["password"] },
  });

  if (!user) throw new AppError("User not found", 404);
  return user;
};

const updateUser = async (userId, id, data) => {
  if (Number(userId) !== Number(id)) {
    throw new AppError("You can only update your own account", 403);
  }

  const user = await User.findByPk(id);
  if (!user) throw new AppError("User not found", 404);

  const updates = {};
  for (const field of ["firstName", "lastName", "phone"]) {
    if (data[field] !== undefined) updates[field] = data[field];
  }

  let emailChanged = false;

  if (data.email !== undefined) {
    const normalizedEmail = String(data.email).trim().toLowerCase();

    if (normalizedEmail !== user.email.toLowerCase()) {
      const existingUser = await User.findOne({
        where: { email: normalizedEmail },
      });

      if (existingUser && Number(existingUser.id) !== Number(user.id)) {
        throw new AppError("Email is already registered", 409);
      }

      updates.email = normalizedEmail;
      updates.emailVerifiedAt = null;
      emailChanged = true;
    }
  }

  await user.update(updates);

  if (emailChanged) {
    try {
      await emailVerificationService.sendVerificationEmail(user);
    } catch (error) {
      console.error("RentDocs profile email verification failed:", {
        code: error.code,
        status: error.status,
      });
    }
  }

  return getMe(userId);
};

/*
 * Export the authenticated user's own account data and records directly
 * associated with that user. Password hashes and internal document storage
 * paths are never included in the export.
 */
const exportMyData = async (userId) => {
  const user = await User.findByPk(userId, {
    attributes: { exclude: ["password"] },
  });

  if (!user) throw new AppError("User not found", 404);

  const exportData = {
    exportedAt: new Date().toISOString(),
    format: "RentDocs account data export",
    account: user.toJSON(),
    records: {},
    notice:
      "This export contains records directly associated with your account. " +
      "It does not include the contents of uploaded files or records owned " +
      "by other users.",
  };

  const modelNames = [
    "Property",
    "Tenant",
    "Tenancy",
    "Payment",
    "Document",
    "Analysis",
    "Maintenance",
  ];

  for (const modelName of modelNames) {
    const Model = models[modelName];
    if (!Model || !Model.rawAttributes.userId) continue;

    const attributes = Object.keys(Model.rawAttributes).filter(
      (attribute) => attribute !== "filePath"
    );

    const rows = await Model.findAll({
      where: { userId },
      attributes,
      order: Model.rawAttributes.createdAt
        ? [["createdAt", "ASC"]]
        : undefined,
    });

    exportData.records[modelName.toLowerCase()] = rows.map((row) =>
      row.toJSON()
    );
  }

  if (models.PropertyAssignment) {
    const assignments = await models.PropertyAssignment.findAll({
      where: {
        [Op.or]: [
          { userId },
          { assignedByUserId: userId },
        ],
      },
      order: [["createdAt", "ASC"]],
    });

    exportData.records.propertyAssignments = assignments.map((row) =>
      row.toJSON()
    );
  }

  return exportData;
};

const deleteUser = async (userId, id) => {
  if (Number(userId) !== Number(id)) {
    throw new AppError("You can only delete your own account", 403);
  }

  throw new AppError(
    "Account deletion requires a reviewed data-retention process. Please contact RentDocs support.",
    409
  );
};

module.exports = {
  getMe,
  getUser,
  updateUser,
  exportMyData,
  deleteUser,
};
