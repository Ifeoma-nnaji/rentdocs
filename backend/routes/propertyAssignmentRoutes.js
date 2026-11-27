"use strict";

const express = require("express");
const router = express.Router();

const propertyAssignmentController = require("../controllers/propertyAssignmentController");
const authMiddleware = require("../errors/authMiddleware");

const {
  createAssignmentValidator,
  updateAssignmentValidator,
  idValidator,
} = require("../validators/propertyAssignmentValidator");

const validate = require("../middleware/validate");

router.use(authMiddleware);

router.post(
  "/",
  createAssignmentValidator,
  validate,
  propertyAssignmentController.createAssignment
);

router.get(
  "/",
  propertyAssignmentController.getAssignments
);

router.get(
  "/:id",
  idValidator,
  validate,
  propertyAssignmentController.getAssignment
);

router.put(
  "/:id",
  idValidator,
  updateAssignmentValidator,
  validate,
  propertyAssignmentController.updateAssignment
);

router.delete(
  "/:id",
  idValidator,
  validate,
  propertyAssignmentController.revokeAssignment
);

module.exports = router;
