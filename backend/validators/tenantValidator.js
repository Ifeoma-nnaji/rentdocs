"use strict";

const { body, param } = require("express-validator");

const createTenantValidator = [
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
    .withMessage("Emergency contact phone is too long"),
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