"use strict";

const fs = require("fs");
const path = require("path");
const { Sequelize, DataTypes } = require("sequelize");

const basename = path.basename(__filename);
const db = {};

const sequelize = require("../database/sequelize");

const modelFiles = fs.readdirSync(__dirname).filter((file) => {
  return (
    file.indexOf(".") !== 0 &&
    file !== basename &&
    file !== "associations.js" &&
    file.endsWith(".js")
  );
});

for (const file of modelFiles) {
  const model = require(path.join(__dirname, file))(sequelize, DataTypes);

  db[model.name] = model;
}

Object.keys(db).forEach((modelName) => {
  if (typeof db[modelName].associate === "function") {
    db[modelName].associate(db);
  }
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;
