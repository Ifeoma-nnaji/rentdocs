"use strict";

const express = require("express");
const router = express.Router();

const maintenanceController = require("../controllers/maintenanceController");
const authMiddleware = require("../errors/authMiddleware");

const {
  createMaintenanceValidator,
  maintenanceIssueIdValidator,
} = require("../validators/maintenanceValidator");

const validate = require("../middleware/validate");

router.use(authMiddleware);

router.post(
  "/",
  createMaintenanceValidator,
  validate,
  maintenanceController.createMaintenanceIssue
);

router.get(
  "/",
  maintenanceController.getMaintenanceIssues
);

router.get(
  "/:issueId",
  maintenanceIssueIdValidator,
  validate,
  maintenanceController.getMaintenanceIssue
);

router.put(
  "/:issueId",
  maintenanceIssueIdValidator,
  createMaintenanceValidator,
  validate,
  maintenanceController.updateMaintenanceIssue
);

router.delete(
  "/:issueId",
  maintenanceIssueIdValidator,
  validate,
  maintenanceController.deleteMaintenanceIssue
);

module.exports = router;