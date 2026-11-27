
"use strict";

const {
  Property,
  User,
  PropertyAssignment,
} = require("../models");

const AppError = require("../errors/AppError");

const permissionFields = [
  "canViewProperty",
  "canManageTenants",
  "canManageTenancies",
  "canViewPayments",
  "canRecordPayments",
  "canManageDocuments",
  "canManageMaintenance",
];

const validatePermissions = (permissions = {}) => {
  if (
    !permissions ||
    typeof permissions !== "object" ||
    Array.isArray(permissions)
  ) {
    throw new AppError("Invalid permissions supplied", 400);
  }

  const result = {};

  for (const [key, value] of Object.entries(permissions)) {
    if (!permissionFields.includes(key)) {
      throw new AppError(`Unknown permission: ${key}`, 400);
    }

    if (typeof value !== "boolean") {
      throw new AppError(`${key} must be true or false`, 400);
    }

    result[key] = value;
  }

  return result;
};

const ensureLandlord = async (landlordId) => {
  const landlord = await User.findByPk(landlordId);

  if (!landlord || landlord.role !== "landlord") {
    throw new AppError(
      "Only landlords can manage property assignments",
      403
    );
  }

  return landlord;
};

const getOwnedProperty = async (landlordId, propertyId) => {
  const property = await Property.findOne({
    where: {
      id: propertyId,
      userId: landlordId,
    },
  });

  if (!property) {
    throw new AppError(
      "Property not found or you do not own this property",
      404
    );
  }

  return property;
};

const getEligibleAssignee = async (userId) => {
  const user = await User.findByPk(userId);

  if (!user || !["agent", "staff"].includes(user.role)) {
    throw new AppError(
      "Assignments can only be given to agent or staff accounts",
      400
    );
  }

  return user;
};

const createAssignment = async (landlordId, data) => {
  await ensureLandlord(landlordId);

  const { propertyId, userId, permissions = {} } = data;

  await getOwnedProperty(landlordId, propertyId);
  await getEligibleAssignee(userId);

  const validatedPermissions = validatePermissions(permissions);

  const finalPermissions = {
    canViewProperty: true,
    canManageTenants: false,
    canManageTenancies: false,
    canViewPayments: false,
    canRecordPayments: false,
    canManageDocuments: false,
    canManageMaintenance: false,
    ...validatedPermissions,
  };

  if (
    !finalPermissions.canViewProperty &&
    permissionFields.some(
      (field) => field !== "canViewProperty" && finalPermissions[field]
    )
  ) {
    throw new AppError(
      "Other permissions require property viewing permission",
      400
    );
  }

  const existingAssignment = await PropertyAssignment.findOne({
    where: {
      propertyId,
      userId,
    },
  });

  if (existingAssignment) {
    await existingAssignment.update({
      assignedByUserId: landlordId,
      status: "active",
      ...finalPermissions,
    });

    return existingAssignment;
  }

  return PropertyAssignment.create({
    propertyId,
    userId,
    assignedByUserId: landlordId,
    status: "active",
    ...finalPermissions,
  });
};

const getAssignments = async (landlordId) => {
  await ensureLandlord(landlordId);

  return PropertyAssignment.findAll({
    where: {
      assignedByUserId: landlordId,
    },
    include: [
      {
        model: Property,
        as: "property",
      },
      {
        model: User,
        as: "assignee",
        attributes: [
          "id",
          "firstName",
          "lastName",
          "email",
          "phone",
          "role",
        ],
      },
    ],
    order: [["createdAt", "DESC"]],
  });
};

const getAssignment = async (landlordId, assignmentId) => {
  await ensureLandlord(landlordId);

  const assignment = await PropertyAssignment.findOne({
    where: {
      id: assignmentId,
      assignedByUserId: landlordId,
    },
    include: [
      {
        model: Property,
        as: "property",
      },
      {
        model: User,
        as: "assignee",
        attributes: [
          "id",
          "firstName",
          "lastName",
          "email",
          "phone",
          "role",
        ],
      },
    ],
  });

  if (!assignment) {
    throw new AppError("Property assignment not found", 404);
  }

  return assignment;
};

const updateAssignment = async (
  landlordId,
  assignmentId,
  permissions
) => {
  const assignment = await getAssignment(
    landlordId,
    assignmentId
  );

  if (assignment.status !== "active") {
    throw new AppError(
      "A revoked assignment must be reactivated before its permissions can be changed",
      400
    );
  }

  const validatedPermissions = validatePermissions(permissions);

  const updatedPermissions = {
    ...validatedPermissions,
  };

  const resultingPermissions = {
    ...Object.fromEntries(
      permissionFields.map((field) => [
        field,
        assignment[field],
      ])
    ),
    ...updatedPermissions,
  };

  if (
    !resultingPermissions.canViewProperty &&
    permissionFields.some(
      (field) =>
        field !== "canViewProperty" &&
        resultingPermissions[field]
    )
  ) {
    throw new AppError(
      "Other permissions require property viewing permission",
      400
    );
  }

  await assignment.update(updatedPermissions);

  return assignment;
};

const revokeAssignment = async (landlordId, assignmentId) => {
  const assignment = await getAssignment(
    landlordId,
    assignmentId
  );

  if (assignment.status === "revoked") {
    throw new AppError("This assignment is already revoked", 400);
  }

  await assignment.update({
    status: "revoked",
  });

  return assignment;
};

module.exports = {
  createAssignment,
  getAssignments,
  getAssignment,
  updateAssignment,
  revokeAssignment,
};

