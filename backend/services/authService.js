"use strict";

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User } = require("../models");
const AppError = require("../errors/AppError");
const env = require("../config/env.config");
const emailVerificationService = require("./emailVerificationService");

const register = async ({ firstName, lastName, email, password, phone }) => {
  const normalizedEmail = String(email || "").trim().toLowerCase();

  const existingUser = await User.findOne({
    where: { email: normalizedEmail },
  });

  if (existingUser) {
    throw new AppError(
      "Email is already registered. Sign in or request a new verification link.",
      409
    );
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  // Public registrations always create unverified landlord accounts.
  // A session is not issued until the email address has been verified.
  const user = await User.create({
    firstName: firstName.trim(),
    lastName: lastName.trim(),
    email: normalizedEmail,
    password: hashedPassword,
    phone: phone ? phone.trim() : null,
    role: "landlord",
    emailVerifiedAt: null,
  });

  let emailSent = true;

  try {
    await emailVerificationService.sendVerificationEmail(user);
  } catch (error) {
    emailSent = false;
    console.error("RentDocs registration verification email failed:", {
      code: error.code,
      status: error.status,
    });
  }

  return {
    email: user.email,
    emailSent,
    verificationRequired: true,
  };
};

const login = async ({ email, password }) => {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const user = await User.findOne({
    where: { email: normalizedEmail },
  });

  if (!user || user.isActive === false) {
    throw new AppError("Invalid email or password", 401);
  }

  const passwordMatches = await bcrypt.compare(password, user.password);

  if (!passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }

  if (!user.emailVerifiedAt) {
    throw new AppError(
      "Please verify your email address before signing in. You can request another verification link below.",
      403
    );
  }

  const token = jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn }
  );

  return {
    user: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      emailVerifiedAt: user.emailVerifiedAt,
    },
    token,
  };
};

module.exports = {
  register,
  login,
};
