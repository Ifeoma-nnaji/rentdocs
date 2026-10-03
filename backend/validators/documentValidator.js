"use strict";

const { body, param } = require("express-validator");

const createDocumentValidator = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Document title is required")
    .isLength({ max: 255 })
    .withMessage("Document title is too long"),

  body("documentType")
    .optional()
    .isIn(["tenancy_agreement", "employment_contract", "other"])
    .withMessage("Invalid document type"),

  body("tenancyId")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Invalid tenancy ID"),
];

const idValidator = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Invalid document ID"),
];

module.exports = {
  createDocumentValidator,
  idValidator,
};