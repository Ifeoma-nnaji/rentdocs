
"use strict";

const { body, param, checkExact } = require("express-validator");

const createAnalysisValidator = [
  body("documentId")
    .isInt({ min: 1 })
    .withMessage("Valid document ID is required"),

  checkExact(
    [body("documentId")],
    {
      locations: ["body"],
      message: "Only documentId is allowed",
    }
  ),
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
