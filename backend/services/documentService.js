"use strict";

const { Document, Tenancy } = require("../models");
const AppError = require("../errors/AppError");

const createDocument = async (userId, data) => {
  if (data.tenancyId) {
    const tenancy = await Tenancy.findOne({
      where: {
        id: data.tenancyId,
        userId,
      },
    });

    if (!tenancy) {
      throw new AppError("Tenancy not found", 404);
    }
  }

  return Document.create({
    ...data,
    userId,
  });
};

const getDocuments = async (userId) => {
  return Document.findAll({
    where: { userId },
    order: [["createdAt", "DESC"]],
  });
};

const getDocument = async (userId, id) => {
  const document = await Document.findOne({
    where: { id, userId },
  });

  if (!document) {
    throw new AppError("Document not found", 404);
  }

  return document;
};

const updateDocument = async (userId, id, data) => {
  const document = await getDocument(userId, id);

  await document.update(data);

  return document;
};

const deleteDocument = async (userId, id) => {
  const document = await getDocument(userId, id);

  await document.destroy();

  return true;
};

module.exports = {
  createDocument,
  getDocuments,
  getDocument,
  updateDocument,
  deleteDocument,
};