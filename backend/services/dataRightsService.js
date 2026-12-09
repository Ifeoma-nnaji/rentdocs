 "use strict";

const { DataRightsRequest, User } = require("../models");
const AppError = require("../errors/AppError");

const publicFields = ["id", "userId", "requestType", "details", "status", "adminResponse", "reviewedBy", "reviewedAt", "createdAt", "updatedAt"];

const submitRequest = async (userId, payload) => {
  const user = await User.findByPk(userId);
  if (!user) throw new AppError("User not found", 404);

  return DataRightsRequest.create({
    userId,
    requestType: payload.requestType,
    details: payload.details.trim(),
  });
};

const listMine = async (userId) =>
  DataRightsRequest.findAll({
    where: { userId },
    attributes: publicFields,
    order: [["createdAt", "DESC"]],
  });

const listAll = async () =>
  DataRightsRequest.findAll({
    attributes: publicFields,
    include: [{ model: User, as: "user", attributes: ["id", "firstName", "lastName", "email"] }],
    order: [["createdAt", "ASC"]],
  });

const reviewRequest = async (requestId, adminId, payload) => {
  const request = await DataRightsRequest.findByPk(requestId);
  if (!request) throw new AppError("Data rights request not found", 404);

  await request.update({
    status: payload.status,
    adminResponse: payload.adminResponse.trim(),
    reviewedBy: adminId,
    reviewedAt: new Date(),
  });

  return request.reload({
    attributes: publicFields,
    include: [{ model: User, as: "user", attributes: ["id", "firstName", "lastName", "email"] }],
  });
};

module.exports = { submitRequest, listMine, listAll, reviewRequest };
