"use strict";

const express = require("express");
const router = express.Router();

const propertyController = require("../controllers/propertyController");
const authMiddleware = require("../errors/authMiddleware");
const {
  createPropertyValidator,
  idValidator,
} = require("../validators/propertyValidator");
const validate = require("../middleware/validate");

router.use(authMiddleware);

router.post(
  "/",
  createPropertyValidator,
  validate,
  propertyController.createProperty,
);

router.get("/", propertyController.getProperties);

router.get("/:id", idValidator, validate, propertyController.getProperty);

router.put(
  "/:id",
  idValidator,
  createPropertyValidator,
  validate,
  propertyController.updateProperty,
);

router.delete("/:id", idValidator, validate, propertyController.deleteProperty);

module.exports = router;
