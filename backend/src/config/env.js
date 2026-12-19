const path = require("path");
const fs = require("fs");
const dotenv = require("dotenv");

function loadEnv() {
  const backendEnv = path.resolve(__dirname, "../../.env");
  const rootAtlasEnv = path.resolve(__dirname, "../../../atlas-credentials.env");

  if (fs.existsSync(backendEnv)) {
    dotenv.config({ path: backendEnv });
  }
  if (!process.env.MONGODB_URI && fs.existsSync(rootAtlasEnv)) {
    dotenv.config({ path: rootAtlasEnv });
  }
}

loadEnv();

module.exports = {
  PORT: Number(process.env.PORT) || 5000,
  MONGODB_URI: process.env.MONGODB_URI,
  MONGODB_DB_NAME: process.env.MONGODB_DB_NAME || "taskplanet",
  JWT_SECRET: process.env.JWT_SECRET,
  CLIENT_ORIGIN: process.env.CLIENT_ORIGIN || "http://localhost:5173",
};
