"use strict";

const express = require("express");
const router = express.Router();

const paymentController = require("../controllers/paymentController");
const authMiddleware = require("../errors/authMiddleware");
const {
  createPaymentValidator,
  idValidator,
} = require("../validators/paymentValidator");
const validate = require("../middleware/validate");

router.use(authMiddleware);

router.post(
  "/",
  createPaymentValidator,
  validate,
  paymentController.createPayment,
);

router.get("/", paymentController.getPayments);

router.get("/:id", idValidator, validate, paymentController.getPayment);

router.put(
  "/:id",
  idValidator,
  createPaymentValidator,
  validate,
  paymentController.updatePayment,
);

router.delete("/:id", idValidator, validate, paymentController.deletePayment);

module.exports = router;
