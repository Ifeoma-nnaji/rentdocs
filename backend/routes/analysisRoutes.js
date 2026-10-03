"use strict";

const express = require("express");
const router = express.Router();

const analysisController = require("../controllers/analysisController");
const authMiddleware = require("../errors/authMiddleware");
const {
  createAnalysisValidator,
  idValidator,
} = require("../validators/analysisValidator");
const validate = require("../middleware/validate");

router.use(authMiddleware);

router.post(
  "/",
  createAnalysisValidator,
  validate,
  analysisController.createAnalysis,
);

router.get("/", analysisController.getAnalyses);

router.get("/:id", idValidator, validate, analysisController.getAnalysis);

router.delete("/:id", idValidator, validate, analysisController.deleteAnalysis);

module.exports = router;
