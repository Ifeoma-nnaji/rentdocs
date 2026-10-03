"use strict";

const { body, param } = require("express-validator");

const createPropertyValidator = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Property title is required")
    .isLength({ max: 255 })
    .withMessage("Property title is too long"),

  body("address")
    .trim()
    .notEmpty()
    .withMessage("Property address is required"),

  body("city")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("City is too long"),

  body("postcode")
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage("Postcode is too long"),

  body("propertyType")
    .optional()
    .isIn(["house", "flat", "bungalow", "room", "studio", "other"])
    .withMessage("Invalid property type"),

  body("bedrooms")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Bedrooms must be a positive number"),

  body("monthlyRent")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Monthly rent must be a positive number"),

  body("description")
    .optional()
    .trim(),
];

const idValidator = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("Invalid property ID"),
];

module.exports = {
  createPropertyValidator,
  idValidator,
};