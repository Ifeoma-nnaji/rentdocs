"use strict";

const { body, param } = require("express-validator");

const createAnalysisValidator = [
  body("documentId")
    .isInt({ min: 1 })
    .withMessage("Valid document ID is required"),
];

const idValidator = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Invalid analysis ID"),
];

module.exports = {
  createAnalysisValidator,
  idValidator,
};