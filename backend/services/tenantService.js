"use strict";

const { Tenant } = require("../models");
const AppError = require("../errors/AppError");

const createTenant = async (userId, data) => {
  return Tenant.create({
    ...data,
    userId,
  });
};

const getTenants = async (userId) => {
  return Tenant.findAll({
    where: { userId },
    order: [["createdAt", "DESC"]],
  });
};

const getTenant = async (userId, id) => {
  const tenant = await Tenant.findOne({
    where: { id, userId },
  });

  if (!tenant) {
    throw new AppError("Tenant not found", 404);
  }

  return tenant;
};

const updateTenant = async (userId, id, data) => {
  const tenant = await getTenant(userId, id);

  await tenant.update(data);

  return tenant;
};

const deleteTenant = async (userId, id) => {
  const tenant = await getTenant(userId, id);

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