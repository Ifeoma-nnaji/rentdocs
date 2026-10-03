"use strict";

const { body, param } = require("express-validator");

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
    .withMessage("Rent amount must be positive"),

  body("rentFrequency")
    .optional()
    .isIn(["weekly", "monthly", "quarterly", "yearly"])
    .withMessage("Invalid rent frequency"),

  body("depositAmount")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Deposit amount must be positive"),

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
];

const idValidator = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Invalid tenancy ID"),
];

module.exports = {
  createTenancyValidator,
  idValidator,
};