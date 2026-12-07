"use strict";

const documentService = require("../services/documentService");
const { getFile } = require("../services/s3StorageService");
const { pipeline } = require("stream/promises");

const createDocument = async (req, res, next) => {
  try {
    const document = await documentService.createDocument(
      req.user,
      req.body
    );

    res.status(201).json({
      success: true,
      message: "Document created successfully",
      data: document,
    });
  } catch (error) {
    next(error);
  }
};

const uploadDocument = async (req, res, next) => {
  try {
    const document = await documentService.uploadDocument(
      req.user,
      req.body,
      req.file
    );

    res.status(201).json({
      success: true,
      message: "Document uploaded and text extracted successfully.",
      data: document,
    });
  } catch (error) {
    next(error);
  }
};

const getDocuments = async (req, res, next) => {
  try {
    const documents = await documentService.getDocuments(req.user);

    res.status(200).json({
      success: true,
      data: documents,
    });
  } catch (error) {
    next(error);
  }
};

const getDocument = async (req, res, next) => {
  try {
    const document = await documentService.getDocument(
      req.user,
      req.params.id
    );

    res.status(200).json({
      success: true,
      data: document,
    });
  } catch (error) {
    next(error);
  }
};

const downloadDocument = async (req, res, next) => {
  try {
    const result = await documentService.getDocumentDownload(
      req.user,
      req.params.id
    );

    if (result.type === "s3") {
      const object = await getFile(result.objectKey);
      res.setHeader("Content-Type", object.ContentType || "application/octet-stream");
      if (object.ContentLength !== undefined) {
        res.setHeader("Content-Length", object.ContentLength);
      }
      const asciiFileName = result.safeFileName.replace(/[^\x20-\x7E]/g, "_");
      const encodedFileName = encodeURIComponent(result.fileName).replace(/[!'()*]/g, (character) =>
        `%${character.charCodeAt(0).toString(16).toUpperCase()}`
      );
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${asciiFileName}"; filename*=UTF-8''${encodedFileName}`
      );
      await pipeline(object.Body, res);
      return;
    }

    return res.download(result.path, result.fileName, (error) => {
      if (error && !res.headersSent) next(error);
    });
  } catch (error) {
    if (res.headersSent) return;
    next(error);
  }
};

const updateDocument = async (req, res, next) => {
  try {
    const document = await documentService.updateDocument(
      req.user,
      req.params.id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Document updated successfully",
      data: document,
    });
  } catch (error) {
    next(error);
  }
};

const deleteDocument = async (req, res, next) => {
  try {
    await documentService.deleteDocument(
      req.user,
      req.params.id
    );

    res.status(200).json({
      success: true,
      message: "Document deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createDocument,
  uploadDocument,
  getDocuments,
  getDocument,
  downloadDocument,
  updateDocument,
  deleteDocument,
};
