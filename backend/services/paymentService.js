"use strict";

const { Op } = require("sequelize");
const {
  Payment,
  Tenancy,
  PropertyAssignment,
} = require("../models");
const AppError = require("../errors/AppError");

const PAYMENT_FIELDS = [
  "tenancyId",
  "amount",
  "paymentDate",
  "paymentMethod",
  "reference",
  "paymentType",
  "status",
  "notes",
];

const getPaymentData = (data) => {
  const result = {};

  for (const field of PAYMENT_FIELDS) {
    if (data[field] !== undefined) {
      result[field] = data[field];
    }
  }

  return result;
};

const getTenancy = async (tenancyId) => {
  const tenancy = await Tenancy.findByPk(tenancyId);

  if (!tenancy) {
    throw new AppError("Tenancy not found", 404);
  }

  return tenancy;
};

const checkAssignmentPermission = async (
  user,
  propertyId,
  permission
) => {
  const assignment = await PropertyAssignment.findOne({
    where: {
      propertyId,
      userId: user.id,
      status: "active",
      [permission]: true,
    },
  });

  if (!assignment) {
    throw new AppError(
      "You do not have permission to access payments for this property",
      403
    );
  }

  return assignment;
};

const getAccessiblePayment = async (user, paymentId) => {
  const payment = await Payment.findByPk(paymentId, {
    include: [
      {
        model: Tenancy,
        as: "tenancy",
        required: true,
      },
    ],
  });

  if (!payment) {
    throw new AppError("Payment not found", 404);
  }

  if (user.role === "landlord") {
    if (payment.userId !== user.id) {
      throw new AppError("Payment not found", 404);
    }

    return payment;
  }

  if (user.role === "agent" || user.role === "staff") {
    await checkAssignmentPermission(
      user,
      payment.tenancy.propertyId,
      "canViewPayments"
    );

    return payment;
  }

  throw new AppError("You are not authorized to access payments", 403);
};

const createPayment = async (user, data) => {
  const tenancy = await getTenancy(data.tenancyId);

  if (user.role === "landlord") {
    if (tenancy.userId !== user.id) {
      throw new AppError("Tenancy not found", 404);
    }
  } else if (user.role === "agent" || user.role === "staff") {
    await checkAssignmentPermission(
      user,
      tenancy.propertyId,
      "canRecordPayments"
    );
  } else {
    throw new AppError("You are not authorized to record payments", 403);
  }

  const paymentData = getPaymentData(data);

  return Payment.create({
    ...paymentData,
    userId: tenancy.userId,
    tenancyId: tenancy.id,
  });
};

const getPayments = async (user) => {
  if (user.role === "landlord") {
    return Payment.findAll({
      where: {
        userId: user.id,
      },
      include: [
        {
          model: Tenancy,
          as: "tenancy",
        },
      ],
      order: [["paymentDate", "DESC"]],
    });
  }

  if (user.role === "agent" || user.role === "staff") {
    const assignments = await PropertyAssignment.findAll({
      where: {
        userId: user.id,
        status: "active",
        canViewPayments: true,
      },
      attributes: ["propertyId"],
    });

    const propertyIds = [
      ...new Set(assignments.map((assignment) => assignment.propertyId)),
    ];

    if (propertyIds.length === 0) {
      return [];
    }

    return Payment.findAll({
      include: [
        {
          model: Tenancy,
          as: "tenancy",
          required: true,
          where: {
            propertyId: {
              [Op.in]: propertyIds,
            },
          },
        },
      ],
      order: [["paymentDate", "DESC"]],
    });
  }

  throw new AppError("You are not authorized to view payments", 403);
};

const getPayment = async (user, id) => {
  return getAccessiblePayment(user, id);
};

const updatePayment = async (user, id, data) => {
  if (user.role !== "landlord") {
    throw new AppError(
      "Only the landlord can update payment records",
      403
    );
  }

  const payment = await Payment.findOne({
    where: {
      id,
      userId: user.id,
    },
  });

  if (!payment) {
    throw new AppError("Payment not found", 404);
  }

  const paymentData = getPaymentData(data);

  if (paymentData.tenancyId !== undefined) {
    const tenancy = await getTenancy(paymentData.tenancyId);

    if (tenancy.userId !== user.id) {
      throw new AppError("Tenancy not found", 404);
    }
  }

  await payment.update(paymentData);

  return getAccessiblePayment(user, payment.id);
};

const deletePayment = async (user, id) => {
  if (user.role !== "landlord") {
    throw new AppError(
      "Only the landlord can delete payment records",
      403
    );
  }

  const payment = await Payment.findOne({
    where: {
      id,
      userId: user.id,
    },
  });

  if (!payment) {
    throw new AppError("Payment not found", 404);
  }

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
