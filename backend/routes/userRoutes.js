
"use strict";

const express = require("express");
const router = express.Router();

const userController = require("../controllers/userController");
const authMiddleware = require("../errors/authMiddleware");
const authorize = require("../middleware/authorize");

const {
  updateUserValidator,
  idValidator,
} = require("../validators/userValidator");

const validate = require("../middleware/validate");

// Every user route requires authentication.
router.use(authMiddleware);

// Users can view their own profile.
router.get("/me", userController.getMe);\n\n// Authenticated users can download their own account data.\nrouter.get("/me/export", userController.exportMyData);

// Only admins can view another user's profile.
router.get(
  "/:id",
  authorize("admin"),
  idValidator,
  validate,
  userController.getUser
);

// Users can update only their own profiles.
router.put(
  "/:id",
  idValidator,
  updateUserValidator,
  validate,
  userController.updateUser
);

// Users can delete only their own accounts.
router.delete(
  "/:id",
  idValidator,
  validate,
  userController.deleteUser
);

module.exports = router;
