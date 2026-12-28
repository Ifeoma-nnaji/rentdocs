"use strict";

const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const { Op } = require("sequelize");

const models = require("../models");
const env = require("../config/env.config");
const AppError = require("../errors/AppError");

const {
  sendAccountDeletionVerificationEmail,
} = require("./emailService");

const TOKEN_EXPIRY_MINUTES = 30;

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

const requestAccountDeletion = async (email) => {
  const normalizedEmail = String(email || "").trim().toLowerCase();

  const genericResponse = {
    message:
      "If an account exists for that email address, we will send a verification link.",
  };

  const user = await models.User.findOne({
    where: { email: normalizedEmail },
  });

  if (!user) {
    return genericResponse;
  }

  await models.AccountDeletionToken.destroy({
    where: {
      userId: user.id,
      usedAt: null,
    },
  });

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);

  const expiresAt = new Date(
    Date.now() + TOKEN_EXPIRY_MINUTES * 60 * 1000
  );

  const tokenRecord = await models.AccountDeletionToken.create({
    userId: user.id,
    tokenHash,
    expiresAt,
    usedAt: null,
  });

  const verificationUrl =
    `${env.frontendUrl}/delete-account/verify?token=${encodeURIComponent(rawToken)}`;

  try {
    await sendAccountDeletionVerificationEmail({
      email: user.email,
      firstName: user.firstName,
      verificationUrl,
    });
  } catch (error) {
    await tokenRecord.destroy();

    console.error(
      "Account deletion verification email could not be sent:",
      error.message
    );

    throw new AppError(
      "We could not send the verification email right now. Please try again later.",
      503
    );
  }

  return genericResponse;
};

const verifyAccountDeletionRequest = async (rawToken) => {
  if (
    typeof rawToken !== "string" ||
    !/^[a-f0-9]{64}$/i.test(rawToken)
  ) {
    throw new AppError(
      "This verification link is invalid or has expired. Please request a new one.",
      400
    );
  }

  const tokenHash = hashToken(rawToken);

  return models.sequelize.transaction(async (transaction) => {
    const tokenRecord = await models.AccountDeletionToken.findOne({
      where: {
        tokenHash,
        usedAt: null,
        expiresAt: {
          [Op.gt]: new Date(),
        },
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!tokenRecord) {
      throw new AppError(
        "This verification link is invalid or has expired. Please request a new one.",
        400
      );
    }

    const user = await models.User.findByPk(tokenRecord.userId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!user) {
      throw new AppError(
        "This verification link is no longer valid. Please contact RentDocs support.",
        400
      );
    }

    const verifiedAt = new Date();

    await models.AccountDeletionRequest.create(
      {
        userId: user.id,
        email: user.email,
        status: "pending_review",
        verifiedAt,
      },
      { transaction }
    );

    tokenRecord.usedAt = verifiedAt;
    await tokenRecord.save({ transaction });

    return {
      message:
        "Your account deletion request has been verified and submitted for review. Your account has not been deleted.",
    };
  });
};


const listDeletionRequests = async (status) => {
  const where = {};
  if (status) where.status = status;

  return models.AccountDeletionRequest.findAll({
    where,
    include: [{
      model: models.User,
      as: "user",
      attributes: ["id", "firstName", "lastName", "email", "role"],
      required: false,
    }],
    order: [["createdAt", "ASC"]],
  });
};

const reviewDeletionRequest = async (requestId, decision) => {
  if (!["approved", "rejected"].includes(decision)) {
    throw new AppError("Decision must be approved or rejected.", 400);
  }

  return models.sequelize.transaction(async (transaction) => {
    const request = await models.AccountDeletionRequest.findByPk(requestId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!request) {
      throw new AppError("Account deletion request not found.", 404);
    }

    if (request.status !== "pending_review") {
      throw new AppError(
        "Only requests awaiting review can be approved or rejected.",
        409
      );
    }

    if (decision === "approved") {
      const user = request.userId
        ? await models.User.findByPk(request.userId, { transaction })
        : null;

      if (!user) {
        throw new AppError(
          "The account associated with this request could not be found. No deletion was performed.",
          409
        );
      }
    }

    const reviewedAt = new Date();

    if (decision === "approved") {
      const user = await models.User.findByPk(request.userId, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!user) {
        throw new AppError(
          "The account associated with this request could not be found. No changes were made.",
          409
        );
      }

      if (user.role === "admin") {
        throw new AppError(
          "Administrator accounts cannot be deactivated through this workflow. Review this request manually.",
          409
        );
      }

      // Active tenancies must be transferred or ended before account deletion
      // can proceed. Never cascade-delete tenancy, tenant, or payment records.
      const activeTenancyCount = await models.Tenancy.count({
        where: {
          userId: user.id,
          status: "active",
        },
        transaction,
      });

      if (activeTenancyCount > 0) {
        throw new AppError(
          `This account cannot be approved for deletion while it manages ${activeTenancyCount} active tenancy record(s). Transfer management or end the tenancy first. No account changes were made.`,
          409
        );
      }

      // Disable access only at this stage. Permanent erasure is a separate,
      // controlled operation so related records are not accidentally deleted.
      await user.update(
        { isActive: false, deactivatedAt: reviewedAt },
        { transaction }
      );
    }

    await request.update({ status: decision, reviewedAt }, { transaction });

    return models.AccountDeletionRequest.findByPk(request.id, {
      transaction,
      include: [{
        model: models.User,
        as: "user",
        attributes: ["id", "firstName", "lastName", "email", "role"],
        required: false,
      }],
    });
  });
};


/**
 * Finalise an approved erasure request.
 *
 * The account's login identity and direct analysis data are erased. Related
 * property, tenant, tenancy, payment, maintenance and agreement records are
 * retained in place because they can contain information belonging to other
 * people or records that may need a documented retention basis. The admin
 * must record that basis and, where known, the end date for retention.
 *
 * The user row becomes a non-login tombstone so MySQL's existing cascading
 * foreign keys cannot accidentally destroy other people's records.
 */
const completeDeletionRequest = async (requestId, retentionReason, retentionUntil) => {
  const reason = String(retentionReason || "").trim();

  if (reason.length < 20 || reason.length > 2000) {
    throw new AppError(
      "A retention reason between 20 and 2,000 characters is required.",
      400
    );
  }

  let parsedRetentionUntil = null;
  if (retentionUntil !== undefined && retentionUntil !== null && retentionUntil !== "") {
    if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(String(retentionUntil))) {
      throw new AppError("Retention end date must use YYYY-MM-DD format.", 400);
    }

    const candidate = new Date(`${retentionUntil}T00:00:00.000Z`);
    if (
      Number.isNaN(candidate.getTime()) ||
      candidate.toISOString().slice(0, 10) !== String(retentionUntil)
    ) {
      throw new AppError("A valid retention end date is required.", 400);
    }
    parsedRetentionUntil = String(retentionUntil);
  }

  return models.sequelize.transaction(async (transaction) => {
    const request = await models.AccountDeletionRequest.findByPk(requestId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!request) {
      throw new AppError("Account deletion request not found.", 404);
    }

    if (request.status !== "approved") {
      throw new AppError(
        "Only an approved account deletion request can be completed.",
        409
      );
    }

    if (!request.userId) {
      throw new AppError(
        "The account linked to this request is unavailable. No erasure was performed.",
        409
      );
    }

    const user = await models.User.findByPk(request.userId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!user || user.role === "admin") {
      throw new AppError(
        "This account cannot be erased through the standard deletion workflow.",
        409
      );
    }

    const unresolvedTenancyCount = await models.Tenancy.count({
      where: {
        userId: user.id,
        status: { [Op.in]: ["active", "pending"] },
      },
      transaction,
    });

    if (unresolvedTenancyCount > 0) {
      throw new AppError(
        `This account still has ${unresolvedTenancyCount} active or pending tenancy record(s). Transfer management or resolve them before completing deletion.`,
        409
      );
    }

    const tombstoneEmail = `deleted-account-${user.id}@deleted.rentdocs.invalid`;
    const randomPassword = crypto.randomBytes(48).toString("hex");
    const unusablePasswordHash = await bcrypt.hash(randomPassword, 12);
    const completedAt = new Date();

    // Revoke all access granted to or by the account before anonymising it.
    if (models.PropertyAssignment) {
      await models.PropertyAssignment.update(
        {
          status: "revoked",
          canViewProperty: false,
          canManageTenants: false,
          canManageTenancies: false,
          canViewPayments: false,
          canRecordPayments: false,
          canManageDocuments: false,
          canManageMaintenance: false,
        },
        {
          where: {
            [Op.or]: [
              { userId: user.id },
              { assignedByUserId: user.id },
            ],
          },
          transaction,
        }
      );
    }

    // Remove AI-derived analysis content associated with the account.
    if (models.Analysis) {
      await models.Analysis.destroy({
        where: { userId: user.id },
        transaction,
      });
    }

    // Remove outstanding account-verification and password-reset tokens.
    if (models.AccountDeletionToken) {
      await models.AccountDeletionToken.destroy({
        where: { userId: user.id },
        transaction,
      });
    }
    if (models.PasswordResetToken) {
      await models.PasswordResetToken.destroy({
        where: { userId: user.id },
        transaction,
      });
    }

    // Retain only a non-identifying audit entry for the user's data-rights
    // request; free-text fields may themselves contain personal information.
    if (models.DataRightsRequest) {
      await models.DataRightsRequest.update(
        {
          details: "Personal details removed following account erasure.",
          adminResponse: null,
        },
        {
          where: { userId: user.id },
          transaction,
        }
      );
    }

    // Anonymise the login identity instead of deleting the parent row:
    // existing database foreign keys use CASCADE and would otherwise erase
    // linked tenancy, payment, property and third-party tenant records.
    await user.update(
      {
        firstName: "Deleted",
        lastName: "Account",
        email: tombstoneEmail,
        password: unusablePasswordHash,
        phone: null,
        isActive: false,
        deactivatedAt: user.deactivatedAt || completedAt,
      },
      { transaction }
    );

    await request.update(
      {
        email: tombstoneEmail,
        status: "completed",
        completedAt,
        retentionReason: reason,
        retentionUntil: parsedRetentionUntil,
      },
      { transaction }
    );

    return {
      id: request.id,
      status: "completed",
      completedAt,
      retentionReason: reason,
      retentionUntil: parsedRetentionUntil,
      message:
        "The account login identity has been anonymised and access revoked. Related tenancy, tenant, property, payment, maintenance and agreement records were retained under the recorded retention decision.",
    };
  });
};

/*
 * Approval disables login access only. It deliberately does not delete,
 * anonymise, or modify the user's properties, tenants, tenancies, payments,
 * documents, analyses, maintenance records, or assignments. A separate
 * retention and erasure workflow is required before a request can be marked
 * completed.
 */

module.exports = {
  requestAccountDeletion,
  verifyAccountDeletionRequest,
  listDeletionRequests,
  reviewDeletionRequest,
  completeDeletionRequest,
};