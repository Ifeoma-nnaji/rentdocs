
"use strict";

const { body, param, checkExact } = require("express-validator");

// Fields that users are allowed to submit.
const allowedTenancyFields = [
  "propertyId",
  "tenantId",
  "startDate",
  "endDate",
  "rentAmount",
  "rentFrequency",
  "depositAmount",
  "depositPaid",
  "status",
  "agreementDocumentId",
  "notes",
];

// CREATE TENANCY VALIDATION
const createTenancyValidator = [
  body("propertyId")
    .isInt({ min: 1 })
    .withMessage("Valid property ID is required"),

  body("tenantId")
    .isInt({ min: 1 })
    .withMessage("Valid tenant ID is required"),

  body("startDate")
    .notEmpty()
    .withMessage("Start date is required")
    .isISO8601()
    .withMessage("Invalid start date"),

  body("endDate")
    .optional()
    .isISO8601()
    .withMessage("Invalid end date"),

  body("rentAmount")
    .notEmpty()
    .withMessage("Rent amount is required")
    .isFloat({ min: 0 })
    .withMessage("Rent amount must be zero or greater"),

  body("rentFrequency")
    .optional()
    .isIn(["weekly", "monthly", "quarterly", "yearly"])
    .withMessage("Invalid rent frequency"),

  body("depositAmount")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Deposit amount must be zero or greater"),

  body("depositPaid")
    .optional()
    .isBoolean()
    .withMessage("depositPaid must be true or false"),

  body("status")
    .optional()
    .isIn(["pending", "active", "ended"])
    .withMessage("Invalid tenancy status"),

  body("agreementDocumentId")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Invalid document ID"),

  body("notes")
    .optional()
    .trim(),

  // Reject fields outside the approved list.
  checkExact(
    allowedTenancyFields.map((field) => body(field)),
    {
      locations: ["body"],
      message: "Request contains unsupported fields",
    }
  ),
];

// UPDATE TENANCY VALIDATION
// All fields are optional because updates can be partial.
const updateTenancyValidator = [
  body("propertyId")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Valid property ID is required"),

  body("tenantId")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Valid tenant ID is required"),

  body("startDate")
    .optional()
    .isISO8601()
    .withMessage("Invalid start date"),

  body("endDate")
    .optional()
    .isISO8601()
    .withMessage("Invalid end date"),

  body("rentAmount")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Rent amount must be zero or greater"),

  body("rentFrequency")
    .optional()
    .isIn(["weekly", "monthly", "quarterly", "yearly"])
    .withMessage("Invalid rent frequency"),

  body("depositAmount")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Deposit amount must be zero or greater"),

  body("depositPaid")
    .optional()
    .isBoolean()
    .withMessage("depositPaid must be true or false"),

  body("status")
    .optional()
    .isIn(["pending", "active", "ended"])
    .withMessage("Invalid tenancy status"),

  body("agreementDocumentId")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Invalid document ID"),

  body("notes")
    .optional()
    .trim(),

  // Reject fields outside the approved list.
  checkExact(
    allowedTenancyFields.map((field) => body(field)),
    {
      locations: ["body"],
      message: "Request contains unsupported fields",
    }
  ),
];

const idValidator = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Invalid tenancy ID"),
];

module.exports = {
  createTenancyValidator,
  updateTenancyValidator,
  idValidator,
};
