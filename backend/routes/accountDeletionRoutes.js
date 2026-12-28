"use strict";

const express = require("express");
const { body, param, query } = require("express-validator");

const router = express.Router();
const accountDeletionController = require("../controllers/accountDeletionController");
const authMiddleware = require("../errors/authMiddleware");
const authorize = require("../middleware/authorize");
const { createRateLimiter } = require("../middleware/authRateLimit");
const validate = require("../middleware/validate");

const requestDeletionLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: "Too many account deletion requests. Please wait before trying again.",
});

const verifyDeletionLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: "Too many verification attempts. Please wait before trying again.",
});

router.post(
  "/request",
  requestDeletionLimiter,
  [body("email").trim().isEmail().withMessage("Please provide a valid email address.").normalizeEmail()],
  validate,
  accountDeletionController.requestDeletion
);

router.post(
  "/verify",
  verifyDeletionLimiter,
  [body("token").isString().trim().notEmpty().withMessage("A valid verification token is required.")],
  validate,
  accountDeletionController.verifyDeletion
);

// Administrative queue and decision endpoints.
router.get(
  "/admin",
  authMiddleware,
  authorize("admin"),
  [query("status").optional().isIn(["pending_review", "approved", "rejected", "completed"])],
  validate,
  accountDeletionController.listDeletionRequests
);

router.patch(
  "/admin/:id/review",
  authMiddleware,
  authorize("admin"),
  [
    param("id").isInt({ min: 1 }).withMessage("A valid request ID is required."),
    body("decision").isIn(["approved", "rejected"]).withMessage("Decision must be approved or rejected."),
  ],
  validate,
  accountDeletionController.reviewDeletionRequest
);

router.post(
  "/admin/:id/complete",
  authMiddleware,
  authorize("admin"),
  [
    param("id").isInt({ min: 1 }).withMessage("A valid request ID is required."),
    body("retentionReason")
      .isString()
      .trim()
      .isLength({ min: 20, max: 2000 })
      .withMessage("A retention reason between 20 and 2,000 characters is required."),
    body("retentionUntil")
      .optional({ nullable: true, checkFalsy: true })
      .isISO8601({ strict: true })
      .withMessage("Retention end date must be a valid YYYY-MM-DD date."),
  ],
  validate,
  accountDeletionController.completeDeletionRequest
);

module.exports = router;
