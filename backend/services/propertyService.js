
"use strict";

const {
  Property,
  PropertyAssignment,
} = require("../models");

const AppError = require("../errors/AppError");

const ensureLandlord = (user) => {
  if (!user || user.role !== "landlord") {
    throw new AppError(
      "Only landlords can perform this action",
      403
    );
  }
};

const createProperty = async (user, data) => {
  ensureLandlord(user);

  return Property.create({
    ...data,
    userId: user.id,
  });
};

const getProperties = async (user) => {
  if (!user) {
    throw new AppError("Authentication required", 401);
  }

  // Landlords can view their own properties.
  if (user.role === "landlord") {
    return Property.findAll({
      where: {
        userId: user.id,
      },
      order: [["createdAt", "DESC"]],
    });
  }

  // Agents and staff can view actively assigned properties
  // only when property viewing permission is enabled.
  if (["agent", "staff"].includes(user.role)) {
    const assignments = await PropertyAssignment.findAll({
      where: {
        userId: user.id,
        status: "active",
        canViewProperty: true,
      },
      include: [
        {
          model: Property,
          as: "property",
          required: true,
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    return assignments.map((assignment) => assignment.property);
  }

  throw new AppError(
    "You do not have permission to view properties",
    403
  );
};

const getProperty = async (user, id) => {
  if (!user) {
    throw new AppError("Authentication required", 401);
  }

  // Landlords can access only properties they own.
  if (user.role === "landlord") {
    const property = await Property.findOne({
      where: {
        id,
        userId: user.id,
      },
    });

    if (!property) {
      throw new AppError("Property not found", 404);
    }

    return property;
  }

  // Agents and staff must have an active assignment
  // with property viewing permission.
  if (["agent", "staff"].includes(user.role)) {
    const assignment = await PropertyAssignment.findOne({
      where: {
        propertyId: id,
        userId: user.id,
        status: "active",
        canViewProperty: true,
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
      throw new AppError("Property not found", 404);
    }

    return assignment.property;
  }

  throw new AppError(
    "You do not have permission to view this property",
    403
  );
};

const updateProperty = async (user, id, data) => {
  ensureLandlord(user);

  const property = await Property.findOne({
    where: {
      id,
      userId: user.id,
    },
  });

  if (!property) {
    throw new AppError("Property not found", 404);
  }

  await property.update(data);

  return property;
};

const deleteProperty = async (user, id) => {
  ensureLandlord(user);

  const property = await Property.findOne({
    where: {
      id,
      userId: user.id,
    },
  });

  if (!property) {
    throw new AppError("Property not found", 404);
  }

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

