"use strict";

const dotenv = require("dotenv");
const path = require("path");

// Load local .env values without overriding Railway's environment variables.
dotenv.config({
  path: path.resolve(__dirname, "../.env"),
});

const env = {
  port: Number(process.env.PORT) || 4000,

  database: {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 3306,
    name: process.env.DB_NAME || "rentdocs",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
  },

  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  },

  // Transactional email is sent through Sendliberty's HTTPS API.
  // Keep these values on the backend only; never expose them to the frontend.
  sendliberty: {
    apiKey: process.env.SL_API_KEY,
    from: process.env.SL_FROM,
  },

  // Retained temporarily for reference while the SMTP integration is retired.
  mail: {
    host: process.env.MAIL_HOST,
    port: Number(process.env.MAIL_PORT) || 587,
    secure: process.env.MAIL_SECURE === "true",
    user: process.env.MAIL_USER,
    password: process.env.MAIL_PASSWORD,
    from: process.env.MAIL_FROM,
  },

  aws: {
    region: process.env.AWS_REGION,
    bucket: process.env.AWS_S3_BUCKET,
  },

  frontendUrl: (
    process.env.FRONTEND_URL || "http://localhost:5173"
  ).replace(/\/+$/, ""),
};

module.exports = env;
