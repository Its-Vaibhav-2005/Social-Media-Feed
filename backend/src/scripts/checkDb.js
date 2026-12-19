const mongoose = require("mongoose");
const { connectDB } = require("../config/db");

async function checkDatabase() {
  try {
    await connectDB();

    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    const names = collections.map((c) => c.name);

    console.log("Connected to database:", db.databaseName);
    console.log("Existing collections:", names.length ? names.join(", ") : "(none)");

    const hasUsers = names.includes("Users");
    const hasPosts = names.includes("Posts");
    console.log("Collection 'Users' present:", hasUsers);
    console.log("Collection 'Posts' present:", hasPosts);

    if (hasUsers) {
      const userCount = await db.collection("Users").countDocuments();
      console.log("Users document count:", userCount);
    }
    if (hasPosts) {
      const postCount = await db.collection("Posts").countDocuments();
      console.log("Posts document count:", postCount);
    }

    const dbList = await db.admin().listDatabases();
    console.log(
      "All databases on cluster:",
      dbList.databases.map((d) => d.name).join(", ")
    );
  } catch (err) {
    console.error("Database check failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

checkDatabase();
