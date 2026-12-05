
"use strict";

const { Sequelize } = require("sequelize");
const dotenv = require("dotenv");
const path = require("path");

// Load local .env values without overriding Railway's environment variables.
dotenv.config({
  path: path.resolve(__dirname, "../.env"),
});

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    dialect: "mysql",
    logging: false,

    pool: {
      max: Number(process.env.DB_POOL_MAX) || 10,
      min: Number(process.env.DB_POOL_MIN) || 0,
      acquire: Number(process.env.DB_POOL_ACQUIRE) || 30000,
      idle: Number(process.env.DB_POOL_IDLE) || 10000,
      evict: 1000,
    },
  }
);

module.exports = sequelize;
