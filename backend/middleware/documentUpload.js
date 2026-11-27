
"use strict";

const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const AppError = require("../errors/AppError");

const uploadDirectory = path.join(
  __dirname,
  "..",
  "uploads",
  "agreements"
);

fs.mkdirSync(uploadDirectory, { recursive: true });

const allowedTypes = {
  ".pdf": ["application/pdf"],
  ".docx": [
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
};

const storage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, uploadDirectory);
  },

  filename: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `${crypto.randomUUID()}${extension}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 1,
  },

  fileFilter: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const acceptedMimes = allowedTypes[extension];

    if (!acceptedMimes || !acceptedMimes.includes(file.mimetype)) {
      return callback(
        new AppError("Upload a PDF or DOCX file only.", 415)
      );
    }

    callback(null, true);
  },
});

const uploadDocumentFile = (req, res, next) => {
  upload.single("file")(req, res, (error) => {
    if (!error) {
      return next();
    }

    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") {
        return next(
          new AppError("The document must not exceed 10 MB.", 413)
        );
      }

      return next(new AppError(error.message, 400));
    }

    next(error);
  });
};

module.exports = uploadDocumentFile;
