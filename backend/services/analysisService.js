
"use strict";

const {
  Analysis,
  Document,
  Tenancy,
  Property,
  PropertyAssignment,
} = require("../models");

const AppError = require("../errors/AppError");

const isLandlord = (user) => user && user.role === "landlord";

const isAssignedRole = (user) =>
  user && ["agent", "staff"].includes(user.role);

const ensureAuthenticated = (user) => {
  if (!user || !user.id) {
    throw new AppError("Authentication required", 401);
  }
};

const getAssignedPropertyIds = async (user) => {
  const assignments = await PropertyAssignment.findAll({
    where: {
      userId: user.id,
      status: "active",
      canManageDocuments: true,
    },
    attributes: ["propertyId"],
  });

  return [
    ...new Set(assignments.map((assignment) => assignment.propertyId)),
  ];
};

const ensureDocumentPermission = async (user, document) => {
  if (isLandlord(user)) {
    if (document.userId !== user.id) {
      throw new AppError("Document not found", 404);
    }

    return;
  }

  if (isAssignedRole(user)) {
    if (!document.tenancy) {
      throw new AppError(
        "This document is not linked to an accessible property tenancy",
        403
      );
    }

    const assignment = await PropertyAssignment.findOne({
      where: {
        userId: user.id,
        propertyId: document.tenancy.propertyId,
        status: "active",
        canManageDocuments: true,
      },
    });

    if (!assignment) {
      throw new AppError(
        "You do not have permission to manage this document",
        403
      );
    }

    return;
  }

  throw new AppError(
    "You do not have permission to access document analysis",
    403
  );
};

const findDocumentForAccess = async (documentId) => {
  return Document.findOne({
    where: {
      id: documentId,
    },
    include: [
      {
        model: Tenancy,
        as: "tenancy",
        required: false,
        include: [
          {
            model: Property,
            as: "property",
            required: false,
          },
        ],
      },
    ],
  });
};

const createAnalysis = async (user, data) => {
  ensureAuthenticated(user);

  const document = await findDocumentForAccess(data.documentId);

  if (!document) {
    throw new AppError("Document not found", 404);
  }

  await ensureDocumentPermission(user, document);

  // The analysis remains owned by the landlord,
  // even when an assigned agent or staff member creates it.
  return Analysis.create({
    documentId: document.id,
    userId: document.userId,
    status: "pending",
  });
};

const getAnalyses = async (user) => {
  ensureAuthenticated(user);

  if (isLandlord(user)) {
    return Analysis.findAll({
      where: {
        userId: user.id,
      },
      include: [
        {
          model: Document,
          as: "document",
        },
      ],
      order: [["createdAt", "DESC"]],
    });
  }

  if (isAssignedRole(user)) {
    const propertyIds = await getAssignedPropertyIds(user);

    if (propertyIds.length === 0) {
      return [];
    }

    return Analysis.findAll({
      include: [
        {
          model: Document,
          as: "document",
          required: true,
          include: [
            {
              model: Tenancy,
              as: "tenancy",
              required: true,
              where: {
                propertyId: propertyIds,
              },
            },
          ],
        },
      ],
      order: [["createdAt", "DESC"]],
    });
  }

  throw new AppError(
    "You do not have permission to view analyses",
    403
  );
};

const getAccessibleAnalysis = async (user, id) => {
  ensureAuthenticated(user);

  let where = { id };

  if (isLandlord(user)) {
    where.userId = user.id;
  } else if (!isAssignedRole(user)) {
    throw new AppError(
      "You do not have permission to access this analysis",
      403
    );
  }

  const analysis = await Analysis.findOne({
    where,
    include: [
      {
        model: Document,
        as: "document",
        required: true,
        include: [
          {
            model: Tenancy,
            as: "tenancy",
            required: false,
            include: [
              {
                model: Property,
                as: "property",
                required: false,
              },
            ],
          },
        ],
      },
    ],
  });

  if (!analysis) {
    throw new AppError("Analysis not found", 404);
  }

  if (isAssignedRole(user)) {
    await ensureDocumentPermission(user, analysis.document);
  }

  return analysis;
};

const getAnalysis = async (user, id) => {
  return getAccessibleAnalysis(user, id);
};

const deleteAnalysis = async (user, id) => {
  ensureAuthenticated(user);

  // Only landlords can delete analyses.
  if (!isLandlord(user)) {
    throw new AppError(
      "Only landlords can delete analyses",
      403
    );
  }

  const analysis = await getAccessibleAnalysis(user, id);

  await analysis.destroy();

  return true;
};

module.exports = {
  createAnalysis,
  getAnalyses,
  getAnalysis,
  deleteAnalysis,
};
