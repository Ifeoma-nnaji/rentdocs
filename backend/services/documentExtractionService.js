
"use strict";

const path = require("path");
const fs = require("fs/promises");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");
const AppError = require("../errors/AppError");

const extractDocumentText = async (filePath) => {
  const extension = path.extname(filePath).toLowerCase();
  let extractedText = "";

  if (extension === ".pdf") {
    const fileBuffer = await fs.readFile(filePath);
    const result = await pdfParse(fileBuffer);
    extractedText = result.text;
  } else if (extension === ".docx") {
    const result = await mammoth.extractRawText({ path: filePath });
    extractedText = result.value;
  } else {
    throw new AppError("Only PDF and DOCX files are supported.", 415);
  }

  extractedText = extractedText.trim();

  if (!extractedText) {
    throw new AppError(
      "No readable text was found. If this is a scanned PDF, OCR support will be needed.",
      422
    );
  }

  return extractedText;
};

module.exports = { extractDocumentText };
