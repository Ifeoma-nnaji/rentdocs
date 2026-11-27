"use strict";

const {
  Tenancy,
  Property,
  Tenant,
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

const ensureLandlord = (user) => {
  ensureAuthenticated(user);

  if (!isLandlord(user)) {
    throw new AppError(
      "Only landlords can perform this action",
      403
    );
  }
};

const getAssignedProperty = async (user, propertyId) => {
  const assignment = await PropertyAssignment.findOne({
    where: {
      propertyId,
      userId: user.id,
      status: "active",
      canManageTenancies: true,
    },
    include: [
      {
        model: Property,
        as: "property",
        required: true,
      },
    ],
  });

  if (!assignment || !assignment.property) {
    throw new AppError(
      "You do not have tenancy management permission for this property",
      403
    );
  }

  return assignment.property;
};

const getAccessibleTenancy = async (user, tenancyId) => {
  ensureAuthenticated(user);

  let tenancy;

  if (isLandlord(user)) {
    tenancy = await Tenancy.findOne({
      where: {
        id: tenancyId,
        userId: user.id,
      },
      include: [
        {
          model: Property,
          as: "property",
        },
        {
          model: Tenant,
          as: "tenant",
        },
      ],
    });
  } else if (isAssignedRole(user)) {
    tenancy = await Tenancy.findOne({
      where: {
        id: tenancyId,
      },
      include: [
        {
          model: Property,
          as: "property",
          required: true,
        },
        {
          model: Tenant,
          as: "tenant",
        },
      ],
    });

    if (tenancy) {
      await getAssignedProperty(user, tenancy.propertyId);
    }
  } else {
    throw new AppError(
      "You do not have permission to access this tenancy",
      403
    );
  }

  if (!tenancy) {
    throw new AppError("Tenancy not found", 404);
  }

  return tenancy;
};

const validateTenantOwnership = async (tenantId, landlordId) => {
  const tenant = await Tenant.findOne({
    where: {
      id: tenantId,
      userId: landlordId,
    },
  });

  if (!tenant) {
    throw new AppError(
      "Tenant not found or does not belong to this property owner",
      404
    );
  }

  return tenant;
};

const createTenancy = async (user, data) => {
  ensureAuthenticated(user);

  let property;

  if (isLandlord(user)) {
    property = await Property.findOne({
      where: {
        id: data.propertyId,
        userId: user.id,
      },
    });

    if (!property) {
      throw new AppError("Property not found", 404);
    }
  } else if (isAssignedRole(user)) {
    property = await getAssignedProperty(user, data.propertyId);
  } else {
    throw new AppError(
      "You do not have permission to create tenancies",
      403
    );
  }

  await validateTenantOwnership(data.tenantId, property.userId);

  return Tenancy.create({
    ...data,
    userId: property.userId,
  });
};

const getTenancies = async (user) => {
  ensureAuthenticated(user);

  if (isLandlord(user)) {
    return Tenancy.findAll({
      where: {
        userId: user.id,
      },
      include: [
        {
          model: Property,
          as: "property",
        },
        {
          model: Tenant,
          as: "tenant",
        },
      ],
      order: [["createdAt", "DESC"]],
    });
  }

  if (isAssignedRole(user)) {
    const assignments = await PropertyAssignment.findAll({
      where: {
        userId: user.id,
        status: "active",
        canManageTenancies: true,
      },
      attributes: ["propertyId"],
    });

    const propertyIds = [
      ...new Set(assignments.map((assignment) => assignment.propertyId)),
    ];

    if (propertyIds.length === 0) {
      return [];
    }

    return Tenancy.findAll({
      where: {
        propertyId: propertyIds,
      },
      include: [
        {
          model: Property,
          as: "property",
        },
        {
          model: Tenant,
          as: "tenant",
        },
      ],
      order: [["createdAt", "DESC"]],
    });
  }

  throw new AppError(
    "You do not have permission to view tenancies",
    403
  );
};

const getTenancy = async (user, id) => {
  return getAccessibleTenancy(user, id);
};

const updateTenancy = async (user, id, data) => {
  const tenancy = await getAccessibleTenancy(user, id);

  let targetProperty = tenancy.property;

  if (data.propertyId && Number(data.propertyId) !== tenancy.propertyId) {
    if (isLandlord(user)) {
      targetProperty = await Property.findOne({
        where: {
          id: data.propertyId,
          userId: user.id,
        },
      });

      if (!targetProperty) {
        throw new AppError("Property not found", 404);
      }
    } else if (isAssignedRole(user)) {
      targetProperty = await getAssignedProperty(user, data.propertyId);

      if (targetProperty.userId !== tenancy.userId) {
        throw new AppError(
          "A tenancy cannot be transferred to another landlord",
          403
        );
      }
    }
  }

  if (data.tenantId) {
    await validateTenantOwnership(
      data.tenantId,
      targetProperty.userId
    );
  }

  // Never allow the request to change the tenancy owner.
  const {
    userId,
    id: ignoredId,
    createdAt,
    updatedAt,
    ...safeData
  } = data;

  await tenancy.update({
    ...safeData,
    userId: tenancy.userId,
  });

  return getAccessibleTenancy(user, tenancy.id);
};

const deleteTenancy = async (user, id) => {
  ensureLandlord(user);

  const tenancy = await getAccessibleTenancy(user, id);

  await tenancy.destroy();

  return true;
};

module.exports = {
  createTenancy,
  getTenancies,
  getTenancy,
  updateTenancy,
  deleteTenancy,
};
