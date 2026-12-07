"use strict";

const express = require("express");
const router = express.Router();

const documentController = require("../controllers/documentController");
const authMiddleware = require("../errors/authMiddleware");
const uploadDocumentFile = require("../middleware/documentUpload");

const {
  createDocumentValidator,
  idValidator,
} = require("../validators/documentValidator");

const validate = require("../middleware/validate");

router.use(authMiddleware);

router.post(
  "/upload",
  uploadDocumentFile,
  documentController.uploadDocument
);

router.post(
  "/",
  createDocumentValidator,
  validate,
  documentController.createDocument
);

router.get("/", documentController.getDocuments);

// Download route must come before the general /:id route.
router.get(
  "/:id/download",
  idValidator,
  validate,
  documentController.downloadDocument
);

router.get(
  "/:id",
  idValidator,
  validate,
  documentController.getDocument
);

router.put(
  "/:id",
  idValidator,
  createDocumentValidator,
  validate,
  documentController.updateDocument
);

router.delete(
  "/:id",
  idValidator,
  validate,
  documentController.deleteDocument
);

module.exports = router;
