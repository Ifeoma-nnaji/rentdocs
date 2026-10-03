"use strict";

const { body, param } = require("express-validator");

const updateUserValidator = [
  body("firstName")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("First name cannot be empty")
    .isLength({ max: 100 })
    .withMessage("First name is too long"),

  body("lastName")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Last name cannot be empty")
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
];

const idValidator = [
  param("id").isInt({ min: 1 }).withMessage("Invalid user ID"),
];

module.exports = {
  updateUserValidator,
  idValidator,
};
