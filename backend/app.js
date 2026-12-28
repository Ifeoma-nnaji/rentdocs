"use strict";

const express = require("express");
const cors = require("cors");

const env = require("./config/env.config");
const AppError = require("./errors/AppError");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const accountDeletionRoutes = require("./routes/accountDeletionRoutes");
const dataRightsRoutes = require("./routes/dataRightsRoutes");
const propertyRoutes = require("./routes/propertyRoutes");
const tenantRoutes = require("./routes/tenantRoutes");
const tenancyRoutes = require("./routes/tenancyRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const documentRoutes = require("./routes/documentRoutes");
const analysisRoutes = require("./routes/analysisRoutes");
const propertyAssignmentRoutes = require("./routes/propertyAssignmentRoutes");
const maintenanceRoutes = require("./routes/maintenanceRoutes");

const errorMiddleware = require("./errors/errorMiddleware");

const app = express();

// The production web origin comes only from FRONTEND_URL.
// Capacitor's local WebView origins are explicitly allowed for the native app.
// Local Vite origins are allowed only outside production.
const allowedOrigins = new Set([
  env.frontendUrl,
  "capacitor://localhost",
  "http://localhost",
  "https://localhost",
]);

if (!env.isProduction) {
  allowedOrigins.add("http://localhost:5173");
  allowedOrigins.add("http://127.0.0.1:5173");
}

const normalizeOrigin = (origin) => {
  // Custom Capacitor schemes are opaque origins to WHATWG URL.origin.
  if (origin === "capacitor://localhost") {
    return origin;
  }

  try {
    return new URL(origin).origin;
  } catch {
    return null;
  }
};

const corsOptions = {
  origin(origin, callback) {
    // Requests without an Origin header are server-to-server/native requests.
    if (!origin) {
      return callback(null, true);
    }

    const normalizedOrigin = normalizeOrigin(origin);

    if (normalizedOrigin && allowedOrigins.has(normalizedOrigin)) {
      return callback(null, true);
    }

    console.warn("Rejected CORS origin:", origin);
    return callback(new AppError("Origin is not allowed by CORS", 403));
  },

  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "RentDocs API is running",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/account-deletion", accountDeletionRoutes);
app.use("/api/data-rights", dataRightsRoutes);
app.use("/api/properties", propertyRoutes);
app.use("/api/tenants", tenantRoutes);
app.use("/api/tenancies", tenancyRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/analyses", analysisRoutes);
app.use("/api/property-assignments", propertyAssignmentRoutes);
app.use("/api/maintenance", maintenanceRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

app.use(errorMiddleware);

module.exports = app;
