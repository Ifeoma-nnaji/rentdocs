"use strict";

const { body, param } = require("express-validator");

const permissionFields = [
  "canViewProperty",
  "canManageTenants",
  "canManageTenancies",
  "canViewPayments",
  "canRecordPayments",
  "canManageDocuments",
  "canManageMaintenance",
];

const validatePermissionsObject = (permissions) => {
  if (
    !permissions ||
    typeof permissions !== "object" ||
    Array.isArray(permissions)
  ) {
    throw new Error("Permissions must be an object");
  }

  for (const [key, value] of Object.entries(permissions)) {
    if (!permissionFields.includes(key)) {
      throw new Error(`Unknown permission: ${key}`);
    }

    if (typeof value !== "boolean") {
      throw new Error(`${key} must be true or false`);
    }
  }

  return true;
};

const createAssignmentValidator = [
  body("propertyId")
    .isInt({ min: 1 })
    .withMessage("A valid property ID is required"),

  body("userId")
    .isInt({ min: 1 })
    .withMessage("A valid agent or staff user ID is required"),

  body("permissions")
    .optional()
    .custom(validatePermissionsObject),
];

const updateAssignmentValidator = [
  body("permissions")
    .exists()
    .withMessage("Permissions are required")
    .bail()
    .custom(validatePermissionsObject)
    .custom((permissions) => {
      if (Object.keys(permissions).length === 0) {
        throw new Error("At least one permission must be supplied");
      }

      return true;
    }),
];

const idValidator = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("A valid assignment ID is required"),
];

module.exports = {
  createAssignmentValidator,
  updateAssignmentValidator,
  idValidator,
};
