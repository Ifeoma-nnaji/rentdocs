const env = require("./env.config");

module.exports = {
  app: {
    name: "RentDocs",
    port: env.port,
  },

  auth: {
    jwtSecret: env.jwt.secret,
    jwtExpiresIn: env.jwt.expiresIn,
  },

  database: env.database,
};