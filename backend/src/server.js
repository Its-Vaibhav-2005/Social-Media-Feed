const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const { PORT, CLIENT_ORIGIN, MONGODB_DB_NAME } = require("./config/env");
const { connectDB } = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const postRoutes = require("./routes/postRoutes");

const app = express();

const allowedOrigins = CLIENT_ORIGIN.split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/$/, "");
      if (
        allowedOrigins.includes("*") ||
        allowedOrigins.includes(normalized) ||
        /^http:\/\/localhost:\d+$/.test(normalized) ||
        /^http:\/\/127\.0\.0\.1:\d+$/.test(normalized)
      ) {
        return callback(null, true);
      }
      return callback(new Error("Origin not allowed by CORS."));
    },
    credentials: false,
  })
);

app.use(express.json({ limit: "8mb" }));

app.get("/", (_req, res) => {
  res.json({
    service: "TaskPlanet Social API",
    status: "ok",
    database: MONGODB_DB_NAME,
  });
});

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    dbState: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    database: MONGODB_DB_NAME,
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);

app.use((_req, res) => {
  res.status(404).json({ message: "Route not found." });
});

app.use((err, _req, res, _next) => {
  if (err && err.type === "entity.too.large") {
    return res.status(413).json({ message: "Uploaded image payload is too large (max 5 MB)." });
  }
  console.error("Unhandled error:", err.message);
  return res.status(500).json({ message: err.message || "Internal server error." });
});

async function startServer() {
  try {
    await connectDB();
    console.log(`MongoDB connected to database: ${mongoose.connection.db.databaseName}`);
    app.listen(PORT, () => {
      console.log(`API server listening on port ${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
}

startServer();
