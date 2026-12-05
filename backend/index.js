
"use strict";

const app = require("./app");
const connectDb = require("./database/connectDb");
const env = require("./config/env.config");

const startServer = async () => {
  try {
    await connectDb();

    app.listen(env.port, "0.0.0.0", () => {
      console.log(
        `RentDocs backend running on 0.0.0.0:${env.port}`
      );
    });
  } catch (error) {
    console.error("Failed to start RentDocs:", error.message);
    process.exit(1);
  }
};

startServer();
