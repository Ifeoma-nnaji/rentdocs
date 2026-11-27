"use strict";

const { body, param } = require("express-validator");

const allowedTenantFields = [
  "propertyId",
  "firstName",
  "lastName",
  "email",
  "phone",
  "address",
  "emergencyContactName",
  "emergencyContactPhone",
];

const tenantFieldsValidator = body().custom((value) => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Invalid tenant data");
  }

  const submittedFields = Object.keys(value);

  const invalidFields = submittedFields.filter(
    (field) => !allowedTenantFields.includes(field)
  );

  if (invalidFields.length > 0) {
    throw new Error(
      `Unsupported tenant fields: ${invalidFields.join(", ")}`
    );
  }

  return true;
});

const createTenantValidator = [
  tenantFieldsValidator,

  body("propertyId")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Invalid property ID"),

  body("firstName")
    .trim()
    .notEmpty()
    .withMessage("First name is required")
    .isLength({ max: 100 })
    .withMessage("First name is too long"),

  body("lastName")
    .trim()
    .notEmpty()
    .withMessage("Last name is required")
    .isLength({ max: 100 })
    .withMessage("Last name is too long"),

  body("email")
    .optional()
    .trim()
    .isEmail()
    .withMessage("Please provide a valid email")
    .normalizeEmail(),

  body("phone")
    .optional()
    .trim()
    .isLength({ max: 30 })
    .withMessage("Phone number is too long"),

  body("address")
    .optional()
    .trim(),

  body("emergencyContactName")
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage("Emergency contact name is too long"),

  body("emergencyContactPhone")
    .optional()
    .trim()
    .isLength({ max: 30 })
    .withMessage("Emergency contact phone number is too long"),
];

const idValidator = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Invalid tenant ID"),
];

module.exports = {
  createTenantValidator,
  idValidator,
};
