"use strict";

const crypto = require("crypto");
const { User, EmailVerificationToken, sequelize } = require("../models");
const AppError = require("../errors/AppError");
const env = require("../config/env.config");
const { sendEmailVerificationEmail } = require("./emailService");

const TOKEN_EXPIRY_HOURS = 24;

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

const sendVerificationEmail = async (user) => {
  if (user.emailVerifiedAt) {
    return;
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(
    Date.now() + TOKEN_EXPIRY_HOURS * 60 * 60 * 1000
  );

  await sequelize.transaction(async (transaction) => {
    await EmailVerificationToken.destroy({
      where: { userId: user.id },
      transaction,
    });

    await EmailVerificationToken.create(
      {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
      { transaction }
    );
  });

  const verificationUrl = new URL("/verify-email", `${env.frontendUrl}/`);
  verificationUrl.searchParams.set("token", rawToken);

  try {
    await sendEmailVerificationEmail({
      email: user.email,
      firstName: user.firstName,
      verificationUrl: verificationUrl.toString(),
    });
  } catch (error) {
    try {
      await EmailVerificationToken.destroy({
        where: { userId: user.id, tokenHash },
      });
    } catch (cleanupError) {
      console.error("Unable to clean up failed email verification token:", {
        message: cleanupError.message,
      });
    }

    throw error;
  }
};

const verifyEmail = async (rawToken) => {
  const tokenHash = hashToken(rawToken);

  await sequelize.transaction(async (transaction) => {
    const tokenRecord = await EmailVerificationToken.findOne({
      where: { tokenHash },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!tokenRecord || tokenRecord.expiresAt <= new Date()) {
      if (tokenRecord) {
        await tokenRecord.destroy({ transaction });
      }

      throw new AppError(
        "This verification link is invalid or has expired. Request a new verification email.",
        400
      );
    }

    const user = await User.findByPk(tokenRecord.userId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!user) {
      throw new AppError(
        "This verification link is invalid or has expired. Request a new verification email.",
        400
      );
    }

    if (!user.emailVerifiedAt) {
      await user.update(
        { emailVerifiedAt: new Date() },
        { transaction }
      );
    }

    await EmailVerificationToken.destroy({
      where: { userId: user.id },
      transaction,
    });
  });

  return {
    message: "Your email address has been verified. You can now sign in.",
  };
};

const resendVerificationEmail = async (email) => {
  const normalizedEmail = String(email || "").trim().toLowerCase();

  const genericResponse = {
    message:
      "If an unverified account exists for that email, a new verification link will be sent.",
  };

  const user = await User.findOne({
    where: { email: normalizedEmail },
  });

  if (!user || user.emailVerifiedAt || user.isActive === false) {
    return genericResponse;
  }

  try {
    await sendVerificationEmail(user);
  } catch (error) {
    console.error("RentDocs verification email delivery failed:", {
      code: error.code,
      status: error.status,
    });

    throw new AppError(
      "We could not send the verification email right now. Please try again later.",
      503
    );
  }

  return genericResponse;
};

module.exports = {
  sendVerificationEmail,
  verifyEmail,
  resendVerificationEmail,
};
