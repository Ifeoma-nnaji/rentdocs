"use strict";

const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const { User, PasswordResetToken, sequelize } = require("../models");
const AppError = require("../errors/AppError");
const env = require("../config/env.config");
const { sendPasswordResetEmail } = require("./emailService");

const TOKEN_EXPIRY_MINUTES = 30;

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

const requestPasswordReset = async (email) => {
  const genericResponse = {
    message:
      "If an account exists with that email address, a password reset link will be sent.",
  };

  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({
    where: { email: normalizedEmail },
  });

  if (!user) {
    return genericResponse;
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(
    Date.now() + TOKEN_EXPIRY_MINUTES * 60 * 1000
  );

  const resetToken = await sequelize.transaction(async (transaction) => {
    await PasswordResetToken.destroy({
      where: { userId: user.id },
      transaction,
    });

    return PasswordResetToken.create(
      {
        userId: user.id,
        tokenHash,
        expiresAt,
        usedAt: null,
      },
      { transaction }
    );
  });

  const resetUrl = new URL("/reset-password", `${env.frontendUrl}/`);
  resetUrl.searchParams.set("token", rawToken);

  try {
    await sendPasswordResetEmail({
      email: user.email,
      resetUrl: resetUrl.toString(),
    });
  } catch (error) {
    console.error("RentDocs password-reset email failed:", {
      code: error.code,
      responseCode: error.responseCode,
      command: error.command,
    });

    try {
      await resetToken.destroy();
    } catch (cleanupError) {
      console.error("Failed to clean up password-reset token:", {
        message: cleanupError.message,
      });
    }

    throw new AppError(
      "Unable to send the password reset email. Please try again later.",
      503
    );
  }

  return genericResponse;
};

const resetPassword = async ({ token, password }) => {
  const tokenHash = hashToken(token);
  const hashedPassword = await bcrypt.hash(password, 12);

  await sequelize.transaction(async (transaction) => {
    const resetRecord = await PasswordResetToken.findOne({
      where: {
        tokenHash,
        usedAt: null,
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!resetRecord || resetRecord.expiresAt <= new Date()) {
      throw new AppError(
        "This password reset link is invalid or has expired. Please request a new one.",
        400
      );
    }

    const user = await User.findByPk(resetRecord.userId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!user) {
      throw new AppError(
        "This password reset link is invalid or has expired. Please request a new one.",
        400
      );
    }

    await user.update(
      { password: hashedPassword },
      { transaction }
    );

    // Delete every reset token for this account in the same transaction.
    // Concurrent requests cannot successfully reuse the token.
    await PasswordResetToken.destroy({
      where: { userId: user.id },
      transaction,
    });
  });

  return {
    message: "Your password has been reset successfully. You can now log in.",
  };
};

module.exports = {
  requestPasswordReset,
  resetPassword,
};
