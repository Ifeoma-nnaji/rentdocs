"use strict";

const documentService = require("../services/documentService");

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
  updateDocument,
  deleteDocument,
};
