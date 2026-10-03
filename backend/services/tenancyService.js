"use strict";

const { Tenancy, Property, Tenant } = require("../models");
const AppError = require("../errors/AppError");

const createTenancy = async (userId, data) => {
  const property = await Property.findOne({
    where: { id: data.propertyId, userId },
  });

  if (!property) {
    throw new AppError("Property not found", 404);
  }

  const tenant = await Tenant.findOne({
    where: { id: data.tenantId, userId },
  });

  if (!tenant) {
    throw new AppError("Tenant not found", 404);
  }

  return Tenancy.create({
    ...data,
    userId,
  });
};

const getTenancies = async (userId) => {
  return Tenancy.findAll({
    where: { userId },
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
};

const getTenancy = async (userId, id) => {
  const tenancy = await Tenancy.findOne({
    where: { id, userId },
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

  if (!tenancy) {
    throw new AppError("Tenancy not found", 404);
  }

  return tenancy;
};

const updateTenancy = async (userId, id, data) => {
  const tenancy = await getTenancy(userId, id);

  if (data.propertyId) {
    const property = await Property.findOne({
      where: { id: data.propertyId, userId },
    });

    if (!property) {
      throw new AppError("Property not found", 404);
    }
  }

  if (data.tenantId) {
    const tenant = await Tenant.findOne({
      where: { id: data.tenantId, userId },
    });

    if (!tenant) {
      throw new AppError("Tenant not found", 404);
    }
  }

  await tenancy.update(data);

  return tenancy;
};

const deleteTenancy = async (userId, id) => {
  const tenancy = await getTenancy(userId, id);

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