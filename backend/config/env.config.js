"use strict";

const dotenv = require("dotenv");
const path = require("path");

// Load local .env values without overriding Railway's environment variables.
dotenv.config({
  path: path.resolve(__dirname, "../.env"),
});

const nodeEnv = process.env.NODE_ENV || "development";
const isProduction = nodeEnv === "production";
const configuredFrontendUrl = process.env.FRONTEND_URL;

if (isProduction && !configuredFrontendUrl) {
  throw new Error(
    "FRONTEND_URL must be set to the canonical production website origin."
  );
}

const frontendUrlValue =
  configuredFrontendUrl || "http://localhost:5173";

let frontendUrl;

try {
  const parsedFrontendUrl = new URL(frontendUrlValue);

  if (
    !["http:", "https:"].includes(parsedFrontendUrl.protocol) ||
    parsedFrontendUrl.username ||
    parsedFrontendUrl.password ||
    parsedFrontendUrl.search ||
    parsedFrontendUrl.hash ||
    (parsedFrontendUrl.pathname !== "/" && parsedFrontendUrl.pathname !== "")
  ) {
    throw new Error("FRONTEND_URL must contain only an HTTP(S) origin.");
  }

  frontendUrl = parsedFrontendUrl.origin;
} catch (error) {
  throw new Error(
    `Invalid FRONTEND_URL configuration: ${error.message}`
  );
}

const env = {
  nodeEnv,
  isProduction,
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

  aws: {
    region: process.env.AWS_REGION,
    bucket: process.env.AWS_S3_BUCKET,
  },

  // One canonical frontend origin is used for CORS and email links.
  frontendUrl,
};

module.exports = env;
