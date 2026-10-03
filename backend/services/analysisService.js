"use strict";

const { Analysis, Document } = require("../models");
const AppError = require("../errors/AppError");

const createAnalysis = async (userId, data) => {
  const document = await Document.findOne({
    where: {
      id: data.documentId,
      userId,
    },
  });

  if (!document) {
    throw new AppError("Document not found", 404);
  }

  return Analysis.create({
    documentId: data.documentId,
    userId,
    status: "pending",
  });
};

const getAnalyses = async (userId) => {
  return Analysis.findAll({
    where: { userId },
    include: [
      {
        model: Document,
        as: "document",
      },
    ],
    order: [["createdAt", "DESC"]],
  });
};

const getAnalysis = async (userId, id) => {
  const analysis = await Analysis.findOne({
    where: {
      id,
      userId,
    },
    include: [
      {
        model: Document,
        as: "document",
      },
    ],
  });

  if (!analysis) {
    throw new AppError("Analysis not found", 404);
  }

  return analysis;
};

const deleteAnalysis = async (userId, id) => {
  const analysis = await getAnalysis(userId, id);

  await analysis.destroy();

  return true;
};

module.exports = {
  createAnalysis,
  getAnalyses,
  getAnalysis,
  deleteAnalysis,
};