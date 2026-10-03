"use strict";

const express = require("express");
const router = express.Router();

const tenancyController = require("../controllers/tenancyController");
const authMiddleware = require("../errors/authMiddleware");
const {
  createTenancyValidator,
  idValidator,
} = require("../validators/tenancyValidator");
const validate = require("../middleware/validate");

router.use(authMiddleware);

router.post(
  "/",
  createTenancyValidator,
  validate,
  tenancyController.createTenancy,
);

router.get("/", tenancyController.getTenancies);

router.get("/:id", idValidator, validate, tenancyController.getTenancy);

router.put(
  "/:id",
  idValidator,
  createTenancyValidator,
  validate,
  tenancyController.updateTenancy,
);

router.delete("/:id", idValidator, validate, tenancyController.deleteTenancy);

module.exports = router;
