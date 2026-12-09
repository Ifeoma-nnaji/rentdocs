 "use strict";

const { body, param } = require("express-validator");

const requestTypes = ["access", "correction", "portability", "erasure", "restriction", "objection"];
const statuses = ["in_review", "awaiting_information", "completed", "rejected"];

const submitValidator = [
  body("requestType").isIn(requestTypes).withMessage("Choose a valid data rights request type."),
  body("details").trim().isLength({ min: 10, max: 5000 }).withMessage("Please provide details between 10 and 5,000 characters."),
];

const reviewValidator = [
  param("id").isInt({ min: 1 }).withMessage("Invalid request ID."),
  body("status").isIn(statuses).withMessage("Choose a valid review status."),
  body("adminResponse").trim().isLength({ min: 2, max: 5000 }).withMessage("An administrator response is required."),
];

module.exports = { submitValidator, reviewValidator };
