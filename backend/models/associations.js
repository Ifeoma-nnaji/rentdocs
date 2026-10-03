"use strict";

const {
  User,
  Property,
  Tenant,
  Tenancy,
  Payment,
  Document,
  Analysis,
} = require("./index");

// User relationships
User.hasMany(Property, {
  foreignKey: "userId",
  as: "properties",
});

User.hasMany(Tenant, {
  foreignKey: "userId",
  as: "tenants",
});

User.hasMany(Tenancy, {
  foreignKey: "userId",
  as: "tenancies",
});

User.hasMany(Payment, {
  foreignKey: "userId",
  as: "payments",
});

User.hasMany(Document, {
  foreignKey: "userId",
  as: "documents",
});

User.hasMany(Analysis, {
  foreignKey: "userId",
  as: "analyses",
});

// Property relationships
Property.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

Property.hasMany(Tenancy, {
  foreignKey: "propertyId",
  as: "tenancies",
});

// Tenant relationships
Tenant.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

Tenant.hasMany(Tenancy, {
  foreignKey: "tenantId",
  as: "tenancies",
});

// Tenancy relationships
Tenancy.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

Tenancy.belongsTo(Property, {
  foreignKey: "propertyId",
  as: "property",
});

Tenancy.belongsTo(Tenant, {
  foreignKey: "tenantId",
  as: "tenant",
});

Tenancy.hasMany(Payment, {
  foreignKey: "tenancyId",
  as: "payments",
});

Tenancy.hasMany(Document, {
  foreignKey: "tenancyId",
  as: "documents",
});

// Payment relationships
Payment.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

Payment.belongsTo(Tenancy, {
  foreignKey: "tenancyId",
  as: "tenancy",
});

// Document relationships
Document.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

Document.belongsTo(Tenancy, {
  foreignKey: "tenancyId",
  as: "tenancy",
});

Document.hasMany(Analysis, {
  foreignKey: "documentId",
  as: "analyses",
});

// Analysis relationships
Analysis.belongsTo(User, {
  foreignKey: "userId",
  as: "user",
});

Analysis.belongsTo(Document, {
  foreignKey: "documentId",
  as: "document",
});