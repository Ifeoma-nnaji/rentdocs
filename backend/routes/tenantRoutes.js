"use strict";

const express = require("express");
const router = express.Router();

const tenantController = require("../controllers/tenantController");
const authMiddleware = require("../errors/authMiddleware");
const {
  createTenantValidator,
  idValidator,
} = require("../validators/tenantValidator");
const validate = require("../middleware/validate");

router.use(authMiddleware);

router.post(
  "/",
  createTenantValidator,
  validate,
  tenantController.createTenant,
);

router.get("/", tenantController.getTenants);

router.get("/:id", idValidator, validate, tenantController.getTenant);

router.put(
  "/:id",
  idValidator,
  createTenantValidator,
  validate,
  tenantController.updateTenant,
);

router.delete("/:id", idValidator, validate, tenantController.deleteTenant);

module.exports = router;
