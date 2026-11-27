
"use strict";

const express = require("express");
const router = express.Router();

const tenancyController = require("../controllers/tenancyController");
const authMiddleware = require("../errors/authMiddleware");

const {
  createTenancyValidator,
  updateTenancyValidator,
  idValidator,
} = require("../validators/tenancyValidator");

const validate = require("../middleware/validate");

router.use(authMiddleware);

// Create tenancy
router.post(
  "/",
  createTenancyValidator,
  validate,
  tenancyController.createTenancy
);

// Get all accessible tenancies
router.get(
  "/",
  tenancyController.getTenancies
);

// Get one tenancy
router.get(
  "/:id",
  idValidator,
  validate,
  tenancyController.getTenancy
);

// Update tenancy using partial updates
router.put(
  "/:id",
  idValidator,
  updateTenancyValidator,
  validate,
  tenancyController.updateTenancy
);

// Delete tenancy
router.delete(
  "/:id",
  idValidator,
  validate,
  tenancyController.deleteTenancy
);

module.exports = router;
