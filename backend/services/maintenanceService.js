
"use strict";

const { Op } = require("sequelize");

const {
  Maintenance,
  Property,
  Tenant,
  PropertyAssignment,
} = require("../models");

const AppError = require("../errors/AppError");

const editableFields = [
  "flatNumber",
  "title",
  "description",
  "priority",
  "status",
  "dateReported",
  "estimatedCost",
  "actualCost",
  "notes",
];

const getAccessibleProperty = async (user, propertyId) => {
  const property = await Property.findByPk(propertyId);

  if (!property) {
    throw new AppError("Property not found", 404);
  }

  if (user.role === "landlord") {
    if (Number(property.userId) !== Number(user.id)) {
      throw new AppError("You do not have access to this property", 403);
    }

    return property;
  }

  if (user.role === "agent" || user.role === "staff") {
    const assignment = await PropertyAssignment.findOne({
      where: {
        propertyId: property.id,
        userId: user.id,
        status: "active",
        canManageMaintenance: true,
      },
    });

    if (!assignment) {
      throw new AppError(
        "You do not have permission to manage maintenance for this property",
        403
      );
    }

    return property;
  }

  throw new AppError("You are not authorised to manage maintenance", 403);
};

const validateTenant = async (tenantId, property) => {
  if (tenantId === undefined || tenantId === null || tenantId === "") {
    return null;
  }

  const tenant = await Tenant.findOne({
    where: {
      id: tenantId,
      userId: property.userId,
    },
  });

  if (!tenant) {
    throw new AppError(
      "The selected tenant does not belong to this property owner",
      400
    );
  }

  return tenant.id;
};

const getMaintenanceIssues = async (user) => {
  let where = {};

  if (user.role === "landlord") {
    where.userId = user.id;
  } else if (user.role === "agent" || user.role === "staff") {
    const assignments = await PropertyAssignment.findAll({
      where: {
        userId: user.id,
        status: "active",
        canManageMaintenance: true,
      },
      attributes: ["propertyId"],
    });

    const propertyIds = assignments.map(
      (assignment) => assignment.propertyId
    );

    if (!propertyIds.length) {
      return [];
    }

    where.propertyId = {
      [Op.in]: propertyIds,
    };
  } else {
    throw new AppError(
      "You are not authorised to view maintenance issues",
      403
    );
  }

  return Maintenance.findAll({
    where,
    include: [
      {
        model: Property,
        as: "property",
        attributes: ["id", ["title", "name"], "address"],
      },
      {
        model: Tenant,
        as: "tenant",
        attributes: ["id", "firstName", "lastName"],
        required: false,
      },
    ],
    order: [["createdAt", "DESC"]],
  });
};

const getMaintenanceIssue = async (user, issueId) => {
  const issue = await Maintenance.findByPk(issueId);

  if (!issue) {
    throw new AppError("Maintenance issue not found", 404);
  }

  const property = await getAccessibleProperty(user, issue.propertyId);

  if (Number(issue.userId) !== Number(property.userId)) {
    throw new AppError("You do not have access to this maintenance issue", 403);
  }

  return Maintenance.findByPk(issueId, {
    include: [
      {
        model: Property,
        as: "property",
        attributes: ["id", ["title", "name"], "address"],
      },
      {
        model: Tenant,
        as: "tenant",
        attributes: ["id", "firstName", "lastName"],
        required: false,
      },
    ],
  });
};

const createMaintenanceIssue = async (user, data) => {
  const property = await getAccessibleProperty(user, data.propertyId);

  const tenantId = await validateTenant(data.tenantId, property);

  const issueData = {
    userId: property.userId,
    propertyId: property.id,
    tenantId,
  };

  editableFields.forEach((field) => {
    if (data[field] !== undefined) {
      issueData[field] = data[field];
    }
  });

  const issue = await Maintenance.create(issueData);

  return getMaintenanceIssue(user, issue.id);
};

const updateMaintenanceIssue = async (user, issueId, data) => {
  const issue = await Maintenance.findByPk(issueId);

  if (!issue) {
    throw new AppError("Maintenance issue not found", 404);
  }

  await getAccessibleProperty(user, issue.propertyId);

  const propertyId =
    data.propertyId !== undefined ? data.propertyId : issue.propertyId;

  const property = await getAccessibleProperty(user, propertyId);

  const tenantId = await validateTenant(
    data.tenantId !== undefined ? data.tenantId : issue.tenantId,
    property
  );

  const updates = {
    propertyId: property.id,
    userId: property.userId,
    tenantId,
  };

  editableFields.forEach((field) => {
    if (data[field] !== undefined) {
      updates[field] = data[field];
    }
  });

  await issue.update(updates);

  return getMaintenanceIssue(user, issue.id);
};

const deleteMaintenanceIssue = async (user, issueId) => {
  const issue = await Maintenance.findByPk(issueId);

  if (!issue) {
    throw new AppError("Maintenance issue not found", 404);
  }

  const property = await getAccessibleProperty(user, issue.propertyId);

  if (Number(issue.userId) !== Number(property.userId)) {
    throw new AppError("You do not have access to this maintenance issue", 403);
  }

  await issue.destroy();
};

module.exports = {
  getMaintenanceIssues,
  getMaintenanceIssue,
  createMaintenanceIssue,
  updateMaintenanceIssue,
  deleteMaintenanceIssue,
};
