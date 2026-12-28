"use strict";

const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");

const {
  registerValidator,
  loginValidator,
} = require("../validators/authValidator");

const {
  loginLimiter,
  registrationLimiter,
  verifyEmailLimiter,
  resendVerificationLimiter,
  forgotPasswordLimiter,
  resetPasswordLimiter,
} = require("../middleware/authRateLimit");

const { body } = require("express-validator");
const validate = require("../middleware/validate");

const emailValidator = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email address")
    .normalizeEmail(),
];

const verifyEmailValidator = [
  body("token")
    .isString()
    .withMessage("A valid verification token is required")
    .trim()
    .notEmpty()
    .withMessage("A valid verification token is required"),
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
  registrationLimiter,
  registerValidator,
  validate,
  authController.register
);

router.post(
  "/login",
  loginLimiter,
  loginValidator,
  validate,
  authController.login
);

router.post(
  "/verify-email",
  verifyEmailLimiter,
  verifyEmailValidator,
  validate,
  authController.verifyEmail
);

router.post(
  "/resend-verification",
  resendVerificationLimiter,
  emailValidator,
  validate,
  authController.resendVerification
);

router.post(
  "/forgot-password",
  forgotPasswordLimiter,
  emailValidator,
  validate,
  authController.forgotPassword
);

router.post(
  "/reset-password",
  resetPasswordLimiter,
  resetPasswordValidator,
  validate,
  authController.resetPassword
);

module.exports = router;
