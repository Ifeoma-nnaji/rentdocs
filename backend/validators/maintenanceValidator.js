"use strict";

const { body, param } = require("express-validator");

const createMaintenanceValidator = [
  body("propertyId")
    .notEmpty()
    .withMessage("Property is required")
    .isInt({ min: 1 })
    .withMessage("Invalid property ID"),

  body("tenantId")
    .optional({ nullable: true, checkFalsy: true })
    .isInt({ min: 1 })
    .withMessage("Invalid tenant ID"),

  body("flatNumber")
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 100 })
    .withMessage("Flat number is too long"),

  body("title")
    .trim()
    .notEmpty()
    .withMessage("Maintenance title is required")
    .isLength({ max: 255 })
    .withMessage("Maintenance title is too long"),

  body("description")
    .trim()
    .notEmpty()
    .withMessage("Description is required"),

  body("priority")
    .optional()
    .isIn(["low", "medium", "high", "urgent"])
    .withMessage("Invalid maintenance priority"),

  body("status")
    .optional()
    .isIn(["open", "in_progress", "resolved"])
    .withMessage("Invalid maintenance status"),

  body("dateReported")
    .optional({ nullable: true, checkFalsy: true })
    .isISO8601()
    .withMessage("Invalid reported date"),

  body("estimatedCost")
    .optional({ nullable: true, checkFalsy: true })
    .isFloat({ min: 0 })
    .withMessage("Estimated cost must be zero or greater"),

  body("actualCost")
    .optional({ nullable: true, checkFalsy: true })
    .isFloat({ min: 0 })
    .withMessage("Actual cost must be zero or greater"),

  body("notes")
    .optional({ nullable: true })
    .isString()
    .withMessage("Notes must be text"),
];

const maintenanceIssueIdValidator = [
  param("issueId")
    .isInt({ min: 1 })
    .withMessage("Invalid maintenance issue ID"),
];

module.exports = {
  createMaintenanceValidator,
  maintenanceIssueIdValidator,
};