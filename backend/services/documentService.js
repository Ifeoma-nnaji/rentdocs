
"use strict";

const fs = require("fs/promises");
const path = require("path");
const { Op } = require("sequelize");

const {
  Document,
  Tenancy,
  PropertyAssignment,
} = require("../models");

const AppError = require("../errors/AppError");

const {
  extractDocumentText,
} = require("./documentExtractionService");

const ALLOWED_DOCUMENT_TYPES = [
  "tenancy_agreement",
  "employment_contract",
  "other",
];

const validateTenancyId = (value) => {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  const tenancyId = Number(value);

  if (!Number.isInteger(tenancyId) || tenancyId < 1) {
    throw new AppError("Invalid tenancy ID.", 400);
  }

  return tenancyId;
};

const getTenancy = async (tenancyId) => {
  const tenancy = await Tenancy.findByPk(tenancyId);

  if (!tenancy) {
    throw new AppError("Tenancy not found", 404);
  }

  return tenancy;
};

const checkDocumentPermission = async (user, tenancy) => {
  if (user.role === "landlord") {
    if (tenancy.userId !== user.id) {
      throw new AppError("Tenancy not found", 404);
    }

    return;
  }

  if (user.role !== "agent" && user.role !== "staff") {
    throw new AppError(
      "You are not authorized to manage documents",
      403
    );
  }

  const assignment = await PropertyAssignment.findOne({
    where: {
      propertyId: tenancy.propertyId,
      userId: user.id,
      status: "active",
      canManageDocuments: true,
    },
  });

  if (!assignment) {
    throw new AppError(
      "You do not have permission to manage documents for this property",
      403
    );
  }
};

const validateDocumentAccess = async (user, tenancyId) => {
  if (!tenancyId) {
    if (user.role !== "landlord") {
      throw new AppError(
        "Agents and staff must link documents to a tenancy",
        400
      );
    }

    return null;
  }

  const tenancy = await getTenancy(tenancyId);

  await checkDocumentPermission(user, tenancy);

  return tenancy;
};

const getAccessibleDocument = async (user, id) => {
  const document = await Document.findByPk(id);

  if (!document) {
    throw new AppError("Document not found", 404);
  }

  if (user.role === "landlord") {
    if (document.userId !== user.id) {
      throw new AppError("Document not found", 404);
    }

    return document;
  }

  if (user.role === "agent" || user.role === "staff") {
    if (!document.tenancyId) {
      throw new AppError("Document not found", 404);
    }

    const tenancy = await getTenancy(document.tenancyId);

    if (tenancy.userId !== document.userId) {
      throw new AppError("Document not found", 404);
    }

    await checkDocumentPermission(user, tenancy);

    return document;
  }

  throw new AppError(
    "You are not authorized to access documents",
    403
  );
};

const getDocumentData = (data) => {
  const result = {};

  if (data.title !== undefined) {
    if (
      typeof data.title !== "string" ||
      !data.title.trim() ||
      data.title.trim().length > 255
    ) {
      throw new AppError("Invalid document title.", 400);
    }

    result.title = data.title.trim();
  }

  if (data.documentType !== undefined) {
    if (!ALLOWED_DOCUMENT_TYPES.includes(data.documentType)) {
      throw new AppError("Invalid document type.", 400);
    }

    result.documentType = data.documentType;
  }

  return result;
};

const createDocument = async (user, data) => {
  const tenancyId = validateTenancyId(data.tenancyId);

  const tenancy = await validateDocumentAccess(user, tenancyId);

  const documentData = getDocumentData(data);

  if (!documentData.title) {
    throw new AppError("Document title is required.", 400);
  }

  return Document.create({
    ...documentData,
    tenancyId,
    userId: tenancy ? tenancy.userId : user.id,
    documentType: documentData.documentType || "tenancy_agreement",
  });
};

const uploadDocument = async (user, data, file) => {
  if (!file) {
    throw new AppError("Please select a PDF or DOCX file.", 400);
  }

  try {
    const tenancyId = validateTenancyId(data.tenancyId);

    const tenancy = await validateDocumentAccess(user, tenancyId);

    const documentType = data.documentType || "tenancy_agreement";

    if (!ALLOWED_DOCUMENT_TYPES.includes(documentType)) {
      throw new AppError("Invalid document type.", 400);
    }

    const extractedText = await extractDocumentText(file.path);

    const title =
      typeof data.title === "string" && data.title.trim()
        ? data.title.trim()
        : path.parse(file.originalname).name;

    if (!title || title.length > 255) {
      throw new AppError("Invalid document title.", 400);
    }

    const relativeFilePath = path
      .relative(path.join(__dirname, ".."), file.path)
      .split(path.sep)
      .join("/");

    return await Document.create({
      userId: tenancy ? tenancy.userId : user.id,
      tenancyId,
      title,
      documentType,
      fileName: file.originalname,
      filePath: relativeFilePath,
      fileUrl: null,
      fileType: file.mimetype,
      fileSize: file.size,
      extractedText,
      status: "completed",
    });
  } catch (error) {
    try {
      await fs.unlink(file.path);
    } catch (cleanupError) {
      if (cleanupError.code !== "ENOENT") {
        console.error(
          "Could not remove failed document upload:",
          cleanupError.message
        );
      }
    }

    throw error;
  }
};

const getDocuments = async (user) => {
  if (user.role === "landlord") {
    return Document.findAll({
      where: {
        userId: user.id,
      },
      order: [["createdAt", "DESC"]],
    });
  }

  if (user.role === "agent" || user.role === "staff") {
    const assignments = await PropertyAssignment.findAll({
      where: {
        userId: user.id,
        status: "active",
        canManageDocuments: true,
      },
      attributes: ["propertyId"],
    });

    const propertyIds = [
      ...new Set(assignments.map((assignment) => assignment.propertyId)),
    ];

    if (propertyIds.length === 0) {
      return [];
    }

    const tenancies = await Tenancy.findAll({
      where: {
        propertyId: {
          [Op.in]: propertyIds,
        },
      },
      attributes: ["id"],
    });

    const tenancyIds = tenancies.map((tenancy) => tenancy.id);

    if (tenancyIds.length === 0) {
      return [];
    }

    return Document.findAll({
      where: {
        tenancyId: {
          [Op.in]: tenancyIds,
        },
      },
      order: [["createdAt", "DESC"]],
    });
  }

  throw new AppError(
    "You are not authorized to view documents",
    403
  );
};

const getDocument = async (user, id) => {
  return getAccessibleDocument(user, id);
};

const updateDocument = async (user, id, data) => {
  const document = await getAccessibleDocument(user, id);

  const updates = getDocumentData(data);

  if (data.tenancyId !== undefined) {
    const tenancyId = validateTenancyId(data.tenancyId);

    const tenancy = await validateDocumentAccess(user, tenancyId);

    if (tenancy && tenancy.userId !== document.userId) {
      throw new AppError(
        "Document cannot be moved to another landlord's tenancy",
        403
      );
    }

    updates.tenancyId = tenancyId;
  }

  await document.update(updates);

  return document;
};

const deleteDocument = async (user, id) => {
  const document = await getAccessibleDocument(user, id);

  const storedPath = document.filePath
    ? path.resolve(__dirname, "..", document.filePath)
    : null;

  if (storedPath) {
    const uploadDirectory = path.resolve(
      __dirname,
      "..",
      "uploads",
      "agreements"
    );

    if (storedPath.startsWith(uploadDirectory + path.sep)) {
      try {
        await fs.unlink(storedPath);
      } catch (error) {
        if (error.code !== "ENOENT") {
          throw error;
        }
      }
    }
  }

  await document.destroy();

  return true;
};

module.exports = {
  createDocument,
  uploadDocument,
  getDocuments,
  getDocument,
  updateDocument,
  deleteDocument,
};

