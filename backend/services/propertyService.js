"use strict";

const { Property } = require("../models");
const AppError = require("../errors/AppError");

const createProperty = async (userId, data) => {
  return Property.create({
    ...data,
    userId,
  });
};

const getProperties = async (userId) => {
  return Property.findAll({
    where: { userId },
    order: [["createdAt", "DESC"]],
  });
};

const getProperty = async (userId, id) => {
  const property = await Property.findOne({
    where: { id, userId },
  });

  if (!property) {
    throw new AppError("Property not found", 404);
  }

  return property;
};

const updateProperty = async (userId, id, data) => {
  const property = await getProperty(userId, id);

  await property.update(data);

  return property;
};

const deleteProperty = async (userId, id) => {
  const property = await getProperty(userId, id);

  await property.destroy();

  return true;
};

module.exports = {
  createProperty,
  getProperties,
  getProperty,
  updateProperty,
  deleteProperty,
};