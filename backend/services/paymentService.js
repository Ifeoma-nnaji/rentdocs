"use strict";

const { Payment, Tenancy } = require("../models");
const AppError = require("../errors/AppError");

const createPayment = async (userId, data) => {
  const tenancy = await Tenancy.findOne({
    where: {
      id: data.tenancyId,
      userId,
    },
  });

  if (!tenancy) {
    throw new AppError("Tenancy not found", 404);
  }

  return Payment.create({
    ...data,
    userId,
  });
};

const getPayments = async (userId) => {
  return Payment.findAll({
    where: { userId },
    include: [
      {
        model: Tenancy,
        as: "tenancy",
      },
    ],
    order: [["paymentDate", "DESC"]],
  });
};

const getPayment = async (userId, id) => {
  const payment = await Payment.findOne({
    where: { id, userId },
    include: [
      {
        model: Tenancy,
        as: "tenancy",
      },
    ],
  });

  if (!payment) {
    throw new AppError("Payment not found", 404);
  }

  return payment;
};

const updatePayment = async (userId, id, data) => {
  const payment = await getPayment(userId, id);

  await payment.update(data);

  return payment;
};

const deletePayment = async (userId, id) => {
  const payment = await getPayment(userId, id);

  await payment.destroy();

  return true;
};

module.exports = {
  createPayment,
  getPayments,
  getPayment,
  updatePayment,
  deletePayment,
};