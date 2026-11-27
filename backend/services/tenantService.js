"use strict";

const {
  Tenant,
  Tenancy,
  Property,
  PropertyAssignment,
} = require("../models");

const AppError = require("../errors/AppError");

const ensureAuthenticated = (user) => {
  if (!user || !user.id) {
    throw new AppError("Authentication required", 401);
  }
};

const ensureLandlord = (user) => {
  ensureAuthenticated(user);

  if (user.role !== "landlord") {
    throw new AppError("Only landlords can perform this action", 403);
  }
};

const ensureTenantPermission = async (user, propertyId) => {
  if (!["agent", "staff"].includes(user.role)) {
    throw new AppError("You do not have permission to manage tenants", 403);
  }

  const assignment = await PropertyAssignment.findOne({
    where: {
      propertyId,
      userId: user.id,
      status: "active",
      canManageTenants: true,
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
      "You do not have tenant management permission for this property",
      403
    );
  }

  return assignment.property;
};

const getAccessibleTenant = async (user, tenantId) => {
  ensureAuthenticated(user);

  if (user.role === "landlord") {
    const tenant = await Tenant.findOne({
      where: {
        id: tenantId,
        userId: user.id,
      },
    });

    if (!tenant) {
      throw new AppError("Tenant not found", 404);
    }

    return tenant;
  }

  if (!["agent", "staff"].includes(user.role)) {
    throw new AppError("You do not have permission to access tenants", 403);
  }

  const tenant = await Tenant.findOne({
    where: {
      id: tenantId,
    },
    include: [
      {
        model: Tenancy,
        as: "tenancies",
        required: true,
        include: [
          {
            model: Property,
            as: "property",
            required: true,
          },
        ],
      },
    ],
  });

  if (!tenant) {
    throw new AppError("Tenant not found", 404);
  }

  const accessibleTenancies = [];

  for (const tenancy of tenant.tenancies) {
    try {
      const property = await ensureTenantPermission(
        user,
        tenancy.propertyId
      );

      if (property.userId === tenant.userId) {
        accessibleTenancies.push(tenancy);
      }
    } catch (error) {
      if (error.statusCode !== 403) {
        throw error;
      }
    }
  }

  if (accessibleTenancies.length === 0) {
    throw new AppError("Tenant not found", 404);
  }

  return tenant;
};

const createTenant = async (user, data) => {
  ensureAuthenticated(user);

  if (user.role === "landlord") {
    return Tenant.create({
      ...data,
      userId: user.id,
    });
  }

  if (["agent", "staff"].includes(user.role)) {
    if (!data.propertyId) {
      throw new AppError(
        "A property ID is required when an agent or staff member creates a tenant",
        400
      );
    }

    const property = await ensureTenantPermission(user, data.propertyId);

    const {
      propertyId,
      ...tenantData
    } = data;

    return Tenant.create({
      ...tenantData,
      userId: property.userId,
    });
  }

  throw new AppError("You do not have permission to create tenants", 403);
};

const getTenants = async (user) => {
  ensureAuthenticated(user);

  if (user.role === "landlord") {
    return Tenant.findAll({
      where: {
        userId: user.id,
      },
      order: [["createdAt", "DESC"]],
    });
  }

  if (!["agent", "staff"].includes(user.role)) {
    throw new AppError("You do not have permission to view tenants", 403);
  }

  const assignments = await PropertyAssignment.findAll({
    where: {
      userId: user.id,
      status: "active",
      canManageTenants: true,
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
      propertyId: propertyIds,
    },
    attributes: ["tenantId", "propertyId", "userId"],
  });

  const tenantIds = [
    ...new Set(tenancies.map((tenancy) => tenancy.tenantId)),
  ];

  if (tenantIds.length === 0) {
    return [];
  }

  return Tenant.findAll({
    where: {
      id: tenantIds,
    },
    order: [["createdAt", "DESC"]],
  });
};

const getTenant = async (user, id) => {
  return getAccessibleTenant(user, id);
};

const updateTenant = async (user, id, data) => {
  const tenant = await getAccessibleTenant(user, id);

  const {
    userId,
    id: ignoredId,
    propertyId,
    createdAt,
    updatedAt,
    ...safeData
  } = data;

  await tenant.update(safeData);

  return tenant;
};

const deleteTenant = async (user, id) => {
  ensureLandlord(user);

  const tenant = await getAccessibleTenant(user, id);

  await tenant.destroy();

  return true;
};

module.exports = {
  createTenant,
  getTenants,
  getTenant,
  updateTenant,
  deleteTenant,
};
