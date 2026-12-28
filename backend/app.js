"use strict";

const express = require("express");
const cors = require("cors");

const env = require("./config/env.config");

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

const allowedOrigins = new Set(
  [
    "https://rentdocs-wq3n.vercel.app",
    "https://rentdocs-liard.vercel.app",
    "https://rentdocs-wq3n-git-main-nnaji-ifeomas-projects.vercel.app",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    ...(env.frontendUrl ? [env.frontendUrl] : []),
  ].map((origin) => origin.replace(/\/+$/, ""))
);

const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin.replace(/\/+$/, ""))) {
      return callback(null, true);
    }

    console.error("Blocked CORS origin:", origin);
    return callback(null, false);
  },

  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));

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