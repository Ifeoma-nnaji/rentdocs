
"use strict";

const express = require("express");
const router = express.Router();

const {
  createProperty,
  getProperties,
  getProperty,
} = require("../controllers/propertyController");

const protect = require("../errors/authMiddleware");
const authorize = require("../middleware/authorize");

const {
  createPropertyValidator,
} = require("../validators/propertyValidator");

const validate = require("../validators/validationMiddleware");

// Protected routes
router.get(
  "/",
  protect,
  authorize("agent", "landlord", "staff"),
  getProperties
);

router.get(
  "/:id",
  protect,
  authorize("agent", "landlord", "developer", "admin"),
  getProperty
);

router.post(
  "/",
  protect,
  authorize("agent", "landlord", "developer", "admin"),
  createPropertyValidator,
  validate,
  createProperty
);

module.exports = router;
