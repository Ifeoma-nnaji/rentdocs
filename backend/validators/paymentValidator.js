"use strict";

const { body, param } = require("express-validator");

const createPaymentValidator = [
  body("tenancyId")
    .isInt({ min: 1 })
    .withMessage("Valid tenancy ID is required"),

  body("amount")
    .notEmpty()
    .withMessage("Payment amount is required")
    .isFloat({ min: 0.01 })
    .withMessage("Payment amount must be greater than zero"),

  body("paymentDate")
    .notEmpty()
    .withMessage("Payment date is required")
    .isISO8601()
    .withMessage("Invalid payment date"),

  body("paymentMethod")
    .optional()
    .isIn(["cash", "bank_transfer", "card", "direct_debit", "other"])
    .withMessage("Invalid payment method"),

  body("reference")
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage("Reference is too long"),

  body("paymentType")
    .optional()
    .isIn(["rent", "deposit", "maintenance", "other"])
    .withMessage("Invalid payment type"),

  body("status")
    .optional()
    .isIn(["pending", "completed", "failed", "refunded"])
    .withMessage("Invalid payment status"),

  body("notes")
    .optional()
    .trim(),
];

const idValidator = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Invalid payment ID"),
];

module.exports = {
  createPaymentValidator,
  idValidator,
};