
"use strict";

const { body, param } = require("express-validator");

const allowedPropertyFields = [
  "title",
  "address",
  "city",
  "postcode",
  "propertyType",
  "bedrooms",
  "monthlyRent",
  "description",
];

const propertyFieldsValidator = body().custom((value) => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Invalid property data");
  }

  const submittedFields = Object.keys(value);

  const invalidFields = submittedFields.filter(
    (field) => !allowedPropertyFields.includes(field)
  );

  if (invalidFields.length > 0) {
    throw new Error(
      `Unsupported property fields: ${invalidFields.join(", ")}`
    );
  }

  return true;
});

const createPropertyValidator = [
  propertyFieldsValidator,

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

