
"use strict";

const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");

const {
  registerValidator,
  loginValidator,
} = require("../validators/authValidator");

const { body } = require("express-validator");
const validate = require("../middleware/validate");

const forgotPasswordValidator = [
  body("email")
    .trim()
    .isEmail()
    .withMessage("Please provide a valid email address")
    .normalizeEmail(),
];

const resetPasswordValidator = [
  body("token")
    .isString()
    .withMessage("A valid reset token is required")
    .trim()
    .notEmpty()
    .withMessage("A valid reset token is required"),

  body("password")
    .isString()
    .withMessage("Password must be a string")
    .isLength({ min: 8, max: 128 })
    .withMessage("Password must be between 8 and 128 characters"),
];

router.post(
  "/register",
  registerValidator,
  validate,
  authController.register
);

router.post(
  "/login",
  loginValidator,
  validate,
  authController.login
);

router.post(
  "/forgot-password",
  forgotPasswordValidator,
  validate,
  authController.forgotPassword
);

router.post(
  "/reset-password",
  resetPasswordValidator,
  validate,
  authController.resetPassword
);

module.exports = router;
