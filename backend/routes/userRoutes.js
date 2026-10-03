"use strict";

const express = require("express");
const router = express.Router();

const userController = require("../controllers/userController");
const authMiddleware = require("../errors/authMiddleware");
const {
  updateUserValidator,
  idValidator,
} = require("../validators/userValidator");
const validate = require("../middleware/validate");

router.get("/me", authMiddleware, userController.getMe);

router.get(
  "/:id",
  authMiddleware,
  idValidator,
  validate,
  userController.getUser,
);

router.put(
  "/:id",
  authMiddleware,
  idValidator,
  updateUserValidator,
  validate,
  userController.updateUser,
);

router.delete(
  "/:id",
  authMiddleware,
  idValidator,
  validate,
  userController.deleteUser,
);

module.exports = router;
