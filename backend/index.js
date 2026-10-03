const app = require("./app");
const connectDb = require("./database/connectDb");
const env = require("./config/env.config");

const startServer = async () => {
  try {
    await connectDb();

    app.listen(env.port, () => {
      console.log(`RentDocs backend running on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error("Failed to start RentDocs:", error.message);
    process.exit(1);
  }
};

startServer();
