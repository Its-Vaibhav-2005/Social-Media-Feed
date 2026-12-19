const dns = require("dns");
const mongoose = require("mongoose");
const { MONGODB_URI, MONGODB_DB_NAME } = require("./env");

async function connectDB() {
  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is not configured in environment variables.");
  }

  // On some Windows setups, Node c-ares defaults to 127.0.0.1 and fails mongodb+srv lookups.
  // Retry with public DNS resolvers only if the initial lookup fails with ECONNREFUSED.
  try {
    return await mongoose.connect(MONGODB_URI, {
      dbName: MONGODB_DB_NAME,
      serverSelectionTimeoutMS: 10000,
    });
  } catch (err) {
    const isSrvRefused =
      err &&
      typeof err.message === "string" &&
      err.message.includes("querySrv") &&
      err.message.includes("ECONNREFUSED");

    if (!isSrvRefused) {
      throw err;
    }

    const currentServers = dns.getServers();
    if (
      currentServers.length === 1 &&
      (currentServers[0] === "127.0.0.1" || currentServers[0] === "::1")
    ) {
      dns.setServers(["1.1.1.1", "8.8.8.8"]);
    } else {
      dns.setServers([...new Set([...currentServers, "1.1.1.1", "8.8.8.8"])]);
    }

    return await mongoose.connect(MONGODB_URI, {
      dbName: MONGODB_DB_NAME,
      serverSelectionTimeoutMS: 10000,
    });
  }
}

module.exports = { connectDB };
