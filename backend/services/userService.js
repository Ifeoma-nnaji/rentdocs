"use strict";

const { User } = require("../models");
const AppError = require("../errors/AppError");

const getMe = async (userId) => {
  const user = await User.findByPk(userId, {
    attributes: {
      exclude: ["password"],
    },
  });

  if (!user) {
    throw new AppError("User not found", 404);
  }

  return user;
};

const getUser = async (id) => {
  const user = await User.findByPk(id, {
    attributes: {
      exclude: ["password"],
    },
  });

  if (!user) {
    throw new AppError("User not found", 404);
  }

  return user;
};

const updateUser = async (userId, id, data) => {
  if (Number(userId) !== Number(id)) {
    throw new AppError("You can only update your own account", 403);
  }

  const user = await User.findByPk(id);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  const allowedFields = [
    "firstName",
    "lastName",
    "email",
    "phone",
  ];

  const updates = {};

  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      updates[field] = data[field];
    }
  }

  await user.update(updates);

  return getMe(userId);
};

const deleteUser = async (userId, id) => {
  if (Number(userId) !== Number(id)) {
    throw new AppError("You can only delete your own account", 403);
  }

  const user = await User.findByPk(id);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  await user.destroy();

  return true;
};

module.exports = {
  getMe,
  getUser,
  updateUser,
  deleteUser,
};